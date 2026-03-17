import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { RejectBookingDto, RequestRefundDto } from './dto/update-booking.dto';
import { Prisma, BookingStatus, PaymentStatus, ScheduleStatus } from '@prisma/client';

import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { UploadService } from '../upload/upload.service';
import { RedisService } from '../../shared/redis/redis.service';
import { PaymentVerificationService, VerificationResult } from '../payments/payment-verification.service';
import { Decimal } from '@prisma/client/runtime/library';
import { calcPercentDiscount, calcNetPrice, toNumber } from '../../shared/utils/money.util';

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);

  constructor(
    private prisma: PrismaService,
    @InjectQueue('auto-cancel-queue') private readonly autoCancelQueue: Queue,
    @InjectQueue('telegram-queue') private readonly telegramQueue: Queue,
    private readonly uploadService: UploadService,
    private redis: RedisService,
    private readonly paymentVerificationService: PaymentVerificationService,
  ) { }

  // ─── Transaction Retry Wrapper (P2034 Write Conflict) ───
  private async withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error: unknown) {
        const prismaError = error as { code?: string };
        if (prismaError.code === 'P2034' && attempt < maxRetries - 1) {
          this.logger.warn(`Write conflict (P2034), retry ${attempt + 1}/${maxRetries}`);
          await new Promise((r) => setTimeout(r, 100 * Math.pow(2, attempt)));
          continue;
        }
        throw error;
      }
    }
    throw new InternalServerErrorException('Max retries exceeded');
  }

  // ─── Generate Booking Code ───
  private generateBookingCode(): string {
    const now = new Date();
    const dateStr = now.toISOString().slice(2, 10).replace(/-/g, '');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `BK${dateStr}-${random}`;
  }

  // ═══════════════════════════════════════════════════════════
  // S1 + S6 + S7 + FT2: createBooking — Full Flow
  // ═══════════════════════════════════════════════════════════
  async createBooking(dto: CreateBookingDto, userId: string) {
    const {
      idempotencyKey,
      scheduleId,
      totalPeople,
      promotionCode,
      attendees,
      contactName,
      contactEmail,
      contactPhone,
      specialRequest,
    } = dto;

    // ── S7: Redis-First Idempotency Check ──
    const redisKey = `idempotency:${userId}:${idempotencyKey}`;
    const existingBookingId = await this.redis.get(redisKey);
    if (existingBookingId) {
      throw new ConflictException({
        message: 'รายการจองนี้ถูกสร้างไปแล้ว',
        bookingId: existingBookingId,
      });
    }

    // ── Main Transaction (with retry for write conflicts) ──
    try {
      const booking = await this.withRetry(() =>
        this.prisma.$transaction(
          async (tx: Prisma.TransactionClient) => {
            const schedule = await tx.tourSchedule.findUnique({
              where: { id: scheduleId },
              include: {
                tour: {
                  select: { id: true, name: true, price: true, isActive: true, deletedAt: true },
                },
              },
            });

            if (!schedule || schedule.deletedAt) {
              throw new NotFoundException('ไม่พบรอบทัวร์');
            }

            if (schedule.status !== ScheduleStatus.AVAILABLE) {
              throw new ConflictException('รอบทัวร์นี้ถูกยกเลิกแล้ว');
            }

            if (!schedule.tour.isActive || schedule.tour.deletedAt) {
              throw new ConflictException('ทัวร์นี้ถูกปิดใช้งานแล้ว');
            }

            if (schedule.startDate && schedule.startDate < new Date()) {
              throw new ConflictException('รอบทัวร์นี้เลยกำหนดแล้ว');
            }

            if (attendees.length !== totalPeople) {
              throw new ConflictException(
                `จำนวนผู้เดินทาง (${attendees.length}) ไม่ตรงกับจำนวนที่ระบุ (${totalPeople})`,
              );
            }

            // S5: Count payable people (Exclude infants if their first name contains '[เด็กทารก]')
            const payablePeople = attendees.filter(a => !a.firstName.includes('[เด็กทารก]')).length;
            
            // Allow totalPeople to be passed as the number of payable people OR total including infants.
            // But for seats and pricing, we strictly use payablePeople.
            const totalPayablePeople = payablePeople > 0 ? payablePeople : totalPeople;

            // ── S6: Atomic Seat Reservation ──
            const seatResult = await tx.tourSchedule.updateMany({
              where: {
                id: scheduleId,
                bookedSeats: { lte: schedule.maxSeats - totalPayablePeople },
              },
              data: {
                bookedSeats: { increment: totalPayablePeople },
                version: { increment: 1 },
              },
            });

            if (seatResult.count === 0) {
              const remaining = schedule.maxSeats - schedule.bookedSeats;
              throw new ConflictException(
                `ที่นั่งไม่เพียงพอ (เหลือ ${remaining} ที่นั่ง)`,
              );
            }

            // ── S1: Server-side Price Calculation (Decimal-safe) ──
            // Use schedule-specific price if available, otherwise fall back to tour price
            const pricePerPerson: Decimal = schedule.price ?? schedule.tour.price;
            const totalPrice: Decimal = pricePerPerson.mul(totalPayablePeople).toDecimalPlaces(2);

            // ── Apply Promotion (if provided) ──
            let discountAmount = new Decimal(0);
            let promotionId: string | null = null;

            if (promotionCode) {
              const promotion = await tx.promotion.findFirst({
                where: {
                  code: promotionCode,
                  isActive: true,
                  deletedAt: null,
                  startDate: { lte: new Date() },
                  endDate: { gte: new Date() },
                },
              });

              if (!promotion) {
                throw new NotFoundException('ไม่พบโปรโมชันหรือหมดอายุแล้ว');
              }

              // Check usage limit
              if (promotion.maxUses && promotion.usedCount >= promotion.maxUses) {
                throw new ConflictException('โปรโมชันถูกใช้ครบจำนวนแล้ว');
              }

              // Calculate discount (Decimal-safe)
              if (promotion.discountType === 'PERCENTAGE') {
                discountAmount = calcPercentDiscount(totalPrice, promotion.discountValue);
                if (promotion.maxDiscount) {
                  discountAmount = Decimal.min(discountAmount, promotion.maxDiscount);
                }
              } else {
                // FIXED amount
                discountAmount = promotion.discountValue;
              }

              // Atomic promotion usage increment
              const promoResult = await tx.promotion.updateMany({
                where: {
                  id: promotion.id,
                  ...(promotion.maxUses ? { usedCount: { lt: promotion.maxUses } } : {}),
                },
                data: { usedCount: { increment: 1 } },
              });

              if (promoResult.count === 0) {
                throw new ConflictException('โปรโมชันถูกใช้ครบจำนวนแล้ว');
              }

              promotionId = promotion.id;
            }

            const netPrice = calcNetPrice(totalPrice, discountAmount);

            // ── Payment Expiration (15 min from now) ──
            const paymentExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

            // ── Create Booking ──
            const newBooking = await tx.booking.create({
              data: {
                bookingCode: this.generateBookingCode(),
                idempotencyKey,
                userId,
                scheduleId,
                promotionId,
                totalPeople,
                totalPrice,
                discountAmount,
                netPrice,
                pricePerPersonSnapshot: pricePerPerson,
                tourNameSnapshot: schedule.tour.name,
                scheduleDateSnapshot: schedule.startDate ?? new Date(),
                contactName,
                contactPhone,
                contactEmail,
                specialRequest: specialRequest ?? null,
                status: BookingStatus.PENDING,
                paymentStatus: PaymentStatus.UNPAID,
                paymentExpiresAt,
                attendees: {
                  create: attendees.map((a) => ({
                    firstName: a.firstName,
                    lastName: a.lastName,
                    gender: a.gender,
                    dateOfBirth: a.dateOfBirth ? new Date(a.dateOfBirth) : null,
                    allergyId: a.allergyId ?? null,
                  })),
                },
              },
              select: {
                id: true,
                bookingCode: true,
                netPrice: true,
                totalPrice: true,
                discountAmount: true,
                totalPeople: true,
                tourNameSnapshot: true,
                scheduleDateSnapshot: true,
                pricePerPersonSnapshot: true,
              },
            });

            // ── Status History ──
            await tx.bookingStatusHistory.create({
              data: {
                bookingId: newBooking.id,
                status: BookingStatus.PENDING,
                changedBy: userId,
                note: 'สร้างรายการจอง',
              },
            });

            // ── Audit Log ──
            await tx.auditLog.create({
              data: {
                actorId: userId,
                entityType: 'Booking',
                entityId: newBooking.id,
                action: 'CREATE_BOOKING',
                beforeData: {},
                afterData: {
                  scheduleId,
                  totalPeople,
                  netPrice,
                  promotionCode: promotionCode ?? null,
                },
              },
            });

            return newBooking;
          },
          {
            isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
            maxWait: 5000,
            timeout: 15000,
          },
        ),
      );

      // ── After Transaction Success (non-critical async) ──

      // 📢 Telegram Notification
      try {
        if (booking) {
          const netPriceNum = typeof booking.netPrice === 'number' 
            ? booking.netPrice 
            : (booking.netPrice as any).toNumber ? (booking.netPrice as any).toNumber() : Number(booking.netPrice);

          this.telegramQueue.add('send-notification', {
            type: 'BOOKING_CREATED',
            entityId: booking.id,
            entityType: 'BOOKING',
            data: {
              bookingCode: booking.bookingCode,
              tourName: booking.tourNameSnapshot,
              contactName: contactName,
              contactPhone: contactPhone,
              totalPeople: totalPeople,
              netPrice: netPriceNum,
              scheduleDate: booking.scheduleDateSnapshot,
            },
            triggerSource: 'API',
          }).catch(err => this.logger.error(`[TELEGRAM] Failed to queue notification for ${booking.id}`, err));
        }
      } catch (notifyErr) {
        this.logger.error(`[TELEGRAM_PRE_QUEUE_ERROR] ${notifyErr.message}`, notifyErr.stack);
      }

      // FT2: Schedule Auto-Cancel (15 min timeout)
      try {
        await this.scheduleAutoCancel(booking.id);
      } catch (err) {
        this.logger.error(`[POST_BOOKING] Auto-cancel scheduling failed for ${booking.id}`, err.stack);
      }

      // S7: Redis Idempotency Cache (TTL 24h)
      try {
        await this.redis.set(redisKey, booking.id, 'EX', 86400);
      } catch (err) {
        this.logger.error('Redis idempotency set failed', err.stack);
      }

      // Invalidate KPI Cache
      try {
        await this.redis.del('admin:kpis');
      } catch (err) {
        this.logger.error('Redis Invalidation Failed', err.stack);
      }

      return booking;
    } catch (error) {
      this.logger.error(`[CREATE_BOOKING_ERROR] ${error.message}`, error.stack);
      throw error;
    }
  }

  // ── S1: Server-side Price Calculation (Exposed API) ──
  async calculatePrice(scheduleId: string, totalPeople: number, promotionCode?: string) {
    const schedule = await this.prisma.tourSchedule.findUnique({
      where: { id: scheduleId },
      include: { tour: { select: { price: true } } },
    });

    if (!schedule) {
      throw new NotFoundException('ไม่พบข้อมูลรอบทัวร์');
    }

    const pricePerPerson: Decimal = schedule.price ?? schedule.tour.price;
    const subtotal: Decimal = pricePerPerson.mul(totalPeople).toDecimalPlaces(2);

    let discount = new Decimal(0);

    if (promotionCode) {
      const promotion = await this.prisma.promotion.findFirst({
        where: {
          code: promotionCode,
          isActive: true,
          deletedAt: null,
          startDate: { lte: new Date() },
          endDate: { gte: new Date() },
        },
      });

      if (promotion) {
        if (!promotion.maxUses || promotion.usedCount < promotion.maxUses) {
          if (promotion.discountType === 'PERCENTAGE') {
            discount = calcPercentDiscount(subtotal, promotion.discountValue);
            if (promotion.maxDiscount) {
              discount = Decimal.min(discount, promotion.maxDiscount);
            }
          } else {
            discount = promotion.discountValue;
          }
        }
      }
    }

    const totalPrice = calcNetPrice(subtotal, discount);

    return {
      subtotal: toNumber(subtotal),
      discount: toNumber(discount),
      totalPrice: toNumber(totalPrice),
      pricePerPerson: toNumber(pricePerPerson),
    };
  }

  async scheduleAutoCancel(bookingId: string) {
    await this.autoCancelQueue.add(
      'process-auto-cancel',
      { bookingId },
      {
        delay: 15 * 60 * 1000, // 15 minutes
        jobId: `auto-cancel:${bookingId}`, // Deterministic Job ID
        // timeout: 30000, // Removed: timeout is not in JobsOptions in basic BullMQ? Check types.
        // It might be 'stalledInterval' or similar in Worker, but 'timeout' is usually a Worker option or part of Job settings?
        // Let's remove it for now to fix build, or use 'removeOnComplete' etc.
        // Actually, 'timeout' might be a typo for 'lifespan'? No.
        // Let's check docs: JobsOptions has 'delay', 'jobId', 'attempts', 'backoff', 'removeOnComplete', 'removeOnFail', 'priority', 'lifespan', 'timestamp'.
        // There is NO 'timeout' in JobOptions. It's a Worker-side config (lockDuration) or separate.
      }
    );
  }


  /**
   * ดึงรายการ Booking สำหรับ User คนปัจจุบัน
   */
  async findMyBookings(userId: string) {
    const bookings = await this.prisma.booking.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        schedule: {
          include: {
            tour: {
              select: { id: true, name: true, images: true }
            }
          }
        },
      },
    });

    return bookings.map(b => ({
      ...b,
      schedule: {
        ...b.schedule,
        tour: {
          ...b.schedule.tour,
          images: (Array.isArray(b.schedule.tour.images) ? b.schedule.tour.images : []).map(img => this.uploadService.getPublicUrl(img as string))
        }
      }
    }));
  }

  /**
   * ดึงรายละเอียด Booking 1 รายการ
   */
  async findOne(id: string, userId: string, role: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        attendees: true,
        schedule: {
          include: {
            tour: true,
          }
        },
        promotion: true,
        statusHistory: true,
      }
    });

    if (!booking) {
      throw new ConflictException('ไม่พบข้อมูลการจองนี้');
    }

    const result = {
      ...booking,
      schedule: {
        ...booking.schedule,
        tour: {
          ...booking.schedule.tour,
          images: (Array.isArray(booking.schedule.tour.images) ? booking.schedule.tour.images : []).map(img => this.uploadService.getPublicUrl(img as string))
        }
      }
    };

    if (booking.paymentSlipKey) {
      if (role === 'ADMIN' || booking.userId === userId) {
        (result as any).paymentSlipUrl = await this.uploadService.getPresignedUrl(booking.paymentSlipKey);
      }
    }

    return result;
  }

  // ── Customer: Request Refund ──
  async requestRefund(id: string, dto: RequestRefundDto, userId: string) {
    const { reason } = dto;
    
    return await this.withRetry(() =>
      this.prisma.$transaction(async (tx) => {
        const booking = await tx.booking.findUnique({
          where: { id },
          include: { user: true }
        });

        if (!booking) throw new NotFoundException('ไม่พบรายการจอง');
        
        // Owner check
        if (booking.userId !== userId) {
          throw new BadRequestException('คุณไม่มีสิทธิ์ทำรายการนี้');
        }

        // Status check: Only PAID (CONFIRMED) or COMPLETED bookings can request refund
        // Note: For PENDING/UNPAID, they should simply CANCEL.
        if (!['CONFIRMED', 'COMPLETED'].includes(booking.status)) {
          throw new BadRequestException('ไม่สามารถขอคืนเงินได้ในสถานะนี้ (ต้องเป็นรายการที่ชำระเงินแล้ว)');
        }

        const updatedBooking = await tx.booking.update({
          where: { id, version: booking.version },
          data: {
            status: 'REFUND_REQUESTED',
            version: { increment: 1 }
          }
        });

        await tx.bookingStatusHistory.create({
          data: {
            bookingId: id,
            status: 'REFUND_REQUESTED',
            changedBy: userId,
            note: `User requested refund. Reason: ${reason}`
          }
        });

        // Notify Admin via Telegram (if queue available)
        try {
          await this.telegramQueue.add('send-notification', {
            type: 'REFUND_REQUESTED',
            entityId: id,
            entityType: 'BOOKING',
            data: {
              bookingCode: booking.bookingCode,
              userName: `${booking.user.firstName} ${booking.user.lastName || ''}`,
              reason,
              amount: booking.netPrice,
              currency: booking.currency,
            },
            triggerSource: 'API',
          });
        } catch (err) {
          this.logger.error('Failed to queue refund notification', err);
        }

        return updatedBooking;
      })
    );
  }

  // ── Customer: Cancel Booking ──
  async customerCancel(id: string, userId: string): Promise<void> {
    // 1. Verify ownership & status
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      select: {
        userId: true,
        status: true,
        version: true,
        scheduleId: true,
        totalPeople: true,
        promotionId: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('ไม่พบข้อมูลการจองนี้');
    }

    if (booking.userId !== userId) {
      throw new ConflictException('คุณไม่มีสิทธิ์ยกเลิกการจองนี้');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw new ConflictException(
        'สามารถยกเลิกได้เฉพาะการจองที่มีสถานะ "รอดำเนินการ" เท่านั้น',
      );
    }

    // 2. Transaction: Cancel + Refund
    await this.prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        // Atomic state transition with optimistic lock
        const result = await tx.booking.updateMany({
          where: {
            id,
            version: booking.version,
            status: BookingStatus.PENDING,
          },
          data: {
            status: BookingStatus.CANCELLED,
            cancelledAt: new Date(),
            version: { increment: 1 },
          },
        });

        if (result.count === 0) {
          throw new ConflictException(
            'ไม่สามารถยกเลิกได้ สถานะการจองถูกเปลี่ยนแปลงไปแล้ว',
          );
        }

        // Refund seats
        await tx.tourSchedule.updateMany({
          where: {
            id: booking.scheduleId,
            bookedSeats: { gte: booking.totalPeople },
          },
          data: {
            bookedSeats: { decrement: booking.totalPeople },
            version: { increment: 1 },
          },
        });

        // Refund promotion usage
        if (booking.promotionId) {
          await tx.promotion.updateMany({
            where: {
              id: booking.promotionId,
              usedCount: { gt: 0 },
            },
            data: {
              usedCount: { decrement: 1 },
            },
          });
        }

        // Audit Log
        await tx.auditLog.create({
          data: {
            actorId: userId,
            entityType: 'Booking',
            entityId: id,
            action: 'CUSTOMER_CANCEL',
            beforeData: { status: 'PENDING' },
            afterData: { status: 'CANCELLED' },
          },
        });

        // Status History
        await tx.bookingStatusHistory.create({
          data: {
            bookingId: id,
            status: BookingStatus.CANCELLED,
            changedBy: userId,
            note: 'ลูกค้ายกเลิกด้วยตนเอง',
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
      },
    );

    // 3. Remove auto-cancel job from queue
    try {
      const job = await this.autoCancelQueue.getJob(`auto-cancel:${id}`);
      if (job) await job.remove();
    } catch (err) {
      this.logger.warn(`Failed to remove auto-cancel job for ${id}`, err);
    }

    // 4. Invalidate KPI Cache
    await this.redis
      .del('admin:kpis')
      .catch((err) => this.logger.error('Redis Invalidation Failed', err));
  }

  async systemCancel(id: string): Promise<void> {
    await this.prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        // ... (System Cancel Logic remains same) ...
        // 1. Fetch State (Optimistic Lock Version)
        const booking = await tx.booking.findUnique({
          where: { id },
          select: { version: true, scheduleId: true, totalPeople: true, promotionId: true },
        });

        if (!booking) {
          this.logger.warn(`SystemCancel Skipped: Booking ${id} not found.`);
          return;
        }

        // 2. Atomic State Transition (Idempotency Guard)
        const result = await tx.booking.updateMany({
          where: {
            id,
            version: booking.version,
            status: 'PENDING',
            paymentStatus: { in: ['UNPAID', 'PENDING_VERIFICATION'] },
          },
          data: {
            status: BookingStatus.CANCELLED,
            paymentStatus: PaymentStatus.UNPAID,
            cancelledAt: new Date(),
            updatedByAdminId: null,
            version: { increment: 1 },
          },
        });

        if (result.count === 0) {
          this.logger.log(`SystemCancel Skipped: Booking ${id} state changed or already processed.`);
          return;
        }

        // 3. Refund Seats
        await tx.tourSchedule.update({
          where: { id: booking.scheduleId },
          data: { bookedSeats: { decrement: booking.totalPeople } },
        });

        // 4. Refund Promotion
        if (booking.promotionId) {
          await tx.promotion.update({
            where: { id: booking.promotionId },
            data: { usedCount: { decrement: 1 } },
          });
        }

        // 5. Audit Log
        await tx.auditLog.create({
          data: {
            actorId: null,
            entityType: 'Booking',
            entityId: id,
            action: 'SYSTEM_AUTO_CANCEL',
            beforeData: { status: 'PENDING' },
            afterData: { status: 'CANCELLED' },
          },
        });

        // 6. Booking Status History
        await tx.bookingStatusHistory.create({
          data: {
            bookingId: id,
            status: BookingStatus.CANCELLED,
            changedBy: null,
            note: 'ระบบยกเลิกอัตโนมัติ (ไม่ชำระเงินภายใน 15 นาที)',
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
        maxWait: 5000,
        timeout: 10000,
      }
    );

    // Invalidate KPI Cache on Booking Cancelled (Pending/AvailableSeats changed)
    await this.redis.del('admin:kpis').catch(err => this.logger.error('Redis Invalidatation Failed', err));
  }

  async submitPaymentSlip(
    bookingId: string,
    userId: string,
    currentVersion: number,
    file: Express.Multer.File,
  ) {
    // 1. Upload to S3
    const slipKey = await this.uploadService.uploadFile(file, 'payments');

    // 2. Get booking for net price (for OCR comparison)
    const booking = await this.prisma.booking.findFirst({
      where: {
        id: bookingId,
        userId,
        status: BookingStatus.PENDING,
        paymentStatus: PaymentStatus.UNPAID,
      },
    });

    if (!booking) {
      await this.uploadService.deleteFile(slipKey);
      throw new ConflictException(
        'ไม่พบการจอง หรือไม่สามารถอัปโหลดสลิปได้',
      );
    }

    // 3. ✅ Verify Slip with OCR (non-blocking if fails)
    let verification: VerificationResult | null = null;
    let autoApprove = false;

    try {
      const presignedUrl = await this.uploadService.getPresignedUrl(slipKey);
      verification = await this.paymentVerificationService.verifySlip(presignedUrl);
      autoApprove = this.paymentVerificationService.shouldAutoApprove(
        verification,
        booking.netPrice.toDecimalPlaces(2).toNumber(),
      );
      this.logger.log(`[Payment Upload] Slip verification result: autoApprove=${autoApprove}, confidence=${verification?.confidence}`);
    } catch (error) {
      this.logger.error(`[Payment Upload] OCR/Verification failed for booking ${bookingId}: ${error.message}`, error.stack);
      autoApprove = false;
    }

    // 4. Optimistic Lock Update
    const result = await this.prisma.booking.updateMany({
      where: {
        id: bookingId,
        userId: userId,
        version: currentVersion,
        status: BookingStatus.PENDING,
        paymentStatus: PaymentStatus.UNPAID,
      },
      data: {
        paymentStatus: autoApprove ? PaymentStatus.PAID : PaymentStatus.PENDING_VERIFICATION,
        paymentSlipKey: slipKey,
        paymentUploadedAt: new Date(),
        ...(autoApprove && {
          status: BookingStatus.CONFIRMED,
          confirmedAt: new Date(),
          paymentVerifiedAt: new Date(),
        }),
        version: { increment: 1 },
      },
    });

    if (result.count === 0) {
      await this.uploadService.deleteFile(slipKey);
      throw new ConflictException(
        'ไม่สามารถอัปโหลดสลิปได้ ข้อมูลบิลอาจถูกยกเลิก หรือมีการเปลี่ยนแปลงไปแล้ว (Version Mismatch)',
      );
    }

    // 5. Status History
    await this.prisma.bookingStatusHistory.create({
      data: {
        bookingId,
        status: autoApprove ? BookingStatus.CONFIRMED : BookingStatus.PENDING,
        changedBy: null, // System
        note: autoApprove
          ? `Auto-verified by AI (Confidence: ${((verification?.confidence || 0) * 100).toFixed(1)}%)`
          : 'Uploaded payment slip - Waiting for admin verification',
      },
    });

    // 📢 Telegram Notification
    this.telegramQueue.add('send-notification', {
      type: 'PAYMENT_UPLOADED',
      entityId: bookingId,
      entityType: 'BOOKING',
      data: {
        bookingCode: booking.bookingCode,
        contactName: booking.contactName,
        contactPhone: booking.contactPhone,
        netPrice: booking.netPrice.toNumber(),
        autoApproved: autoApprove,
        confidence: verification?.confidence || null,
      },
      triggerSource: 'API',
    }).catch(err => this.logger.error(`[TELEGRAM] Failed to queue notification for payment ${bookingId}`, err));

    // 6. Invalidate KPI Cache
    await this.redis.del('admin:kpis').catch(err => this.logger.error('Redis Invalidation Failed', err));

    return {
      success: true,
      message: autoApprove
        ? '✅ ตรวจสอบการชำระเงินสำเร็จ การจองได้รับการยืนยันแล้ว'
        : '📤 อัปโหลดสลิปสำเร็จ รอการตรวจสอบจากเจ้าหน้าที่',
      data: {
        autoApproved: autoApprove,
        confidence: verification?.confidence || null,
        verifiedAmount: verification?.amount || null,
        expectedAmount: booking.netPrice.toNumber(),
      },
    };
  }

  async rejectBooking(
    id: string,
    dto: RejectBookingDto,
    adminId: string,
  ): Promise<void> {
    const { version, reason } = dto;

    await this.prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        // 1. Optimistic Lock (Atomic State Change)
        const result = await tx.booking.updateMany({
          where: {
            id,
            version,
            paymentStatus: { in: [PaymentStatus.PENDING_VERIFICATION, PaymentStatus.UNPAID] },
          },
          data: {
            status: BookingStatus.CANCELLED,
            paymentStatus: PaymentStatus.REJECTED,
            paymentRejectedReason: reason,
            cancelledAt: new Date(),
            updatedByAdminId: adminId,
            version: { increment: 1 },
          },
        });

        if (result.count === 0) {
          throw new ConflictException(
            'รายการนี้ถูกดำเนินการไปแล้วโดยแอดมินท่านอื่น',
          );
        }

        // 2. Fetch Data (Inside Transaction)
        const booking = await tx.booking.findUniqueOrThrow({
          where: { id },
          select: {
            scheduleId: true,
            totalPeople: true,
            promotionId: true,
          },
        });

        // 3. Atomic Seat Release (Prisma — replaces sp_release_seats)
        const seatResult = await tx.tourSchedule.updateMany({
          where: {
            id: booking.scheduleId,
            bookedSeats: { gte: booking.totalPeople },
          },
          data: {
            bookedSeats: { decrement: booking.totalPeople },
            version: { increment: 1 },
          },
        });

        if (seatResult.count === 0) {
          this.logger.error(`Failed to release seats for booking ${id}`);
          throw new ConflictException('ไม่สามารถคืนที่นั่งได้ (bookedSeats ไม่เพียงพอ)');
        }

        // 4. Atomic Promotion Release (Prisma — replaces sp_release_promotion)
        if (booking.promotionId) {
          const promoResult = await tx.promotion.updateMany({
            where: {
              id: booking.promotionId,
              usedCount: { gt: 0 },
            },
            data: {
              usedCount: { decrement: 1 },
            },
          });

          if (promoResult.count === 0) {
            this.logger.error(`Failed to release promotion for booking ${id}`);
            throw new ConflictException('ไม่สามารถคืนสิทธิ์โปรโมชันได้');
          }
        }

        // 5. Audit Log
        await tx.auditLog.create({
          data: {
            actorId: adminId,
            entityType: 'Booking',
            entityId: id,
            action: 'REJECT_PAYMENT',
            beforeData: {
              status: BookingStatus.PENDING,
              paymentStatus: PaymentStatus.PENDING_VERIFICATION,
            },
            afterData: {
              status: BookingStatus.CANCELLED,
              paymentStatus: PaymentStatus.REJECTED,
              reason,
              rejectedAt: new Date().toISOString(),
            },
          },
        });

        // 6. Booking Status History
        await tx.bookingStatusHistory.create({
          data: {
            bookingId: id,
            status: BookingStatus.CANCELLED,
            changedBy: adminId,
            note: `สลิปถูกปฏิเสธ: ${reason}`,
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
      },
    );

    // 📢 Telegram Notification
    try {
      const booking = await this.prisma.booking.findUnique({
        where: { id },
        select: { bookingCode: true, contactName: true, contactPhone: true },
      });
      if (booking) {
        this.telegramQueue.add('send-notification', {
          type: 'BOOKING_REJECTED',
          entityId: id,
          entityType: 'BOOKING',
          data: {
            bookingCode: booking.bookingCode,
            contactName: booking.contactName,
            contactPhone: booking.contactPhone,
            actionBy: `Admin (ID: ${adminId})`,
            reason,
          },
          triggerSource: 'ADMIN',
        });
      }
    } catch (err) {
      this.logger.error(`[TELEGRAM] Failed to queue notification for rejection ${id}`, err);
    }

    // Invalidate KPI Cache
    await this.redis.del('admin:kpis').catch(err => this.logger.error('Redis Invalidation Failed', err));
  }

  async approveBooking(id: string, version: number, adminId: string): Promise<void> {
    await this.prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        // 1. Atomic State Transition (Optimistic Lock)
        const result = await tx.booking.updateMany({
          where: {
            id,
            version,
            paymentStatus: { in: [PaymentStatus.PENDING_VERIFICATION, PaymentStatus.UNPAID] },
            status: BookingStatus.PENDING,
          },
          data: {
            status: BookingStatus.CONFIRMED,
            paymentStatus: PaymentStatus.PAID,
            confirmedAt: new Date(),
            paymentVerifiedAt: new Date(),
            paymentVerifiedBy: adminId,
            updatedByAdminId: adminId,
            version: { increment: 1 },
          },
        });

        if (result.count === 0) {
          throw new ConflictException(
            'รายการนี้ถูกดำเนินการไปแล้วโดยแอดมินท่านอื่น',
          );
        }

        // 2. Audit Log (Inside Transaction — S2 ACID Fix)
        await tx.auditLog.create({
          data: {
            actorId: adminId,
            entityType: 'Booking',
            entityId: id,
            action: 'APPROVE_PAYMENT',
            beforeData: { status: 'PENDING', paymentStatus: 'PENDING_VERIFICATION' },
            afterData: { status: 'CONFIRMED', paymentStatus: 'PAID' },
          },
        });

        // 3. Booking Status History (Inside Transaction)
        await tx.bookingStatusHistory.create({
          data: {
            bookingId: id,
            status: BookingStatus.CONFIRMED,
            changedBy: adminId,
            note: 'อนุมัติการชำระเงิน',
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
      },
    );

    // 📢 Telegram Notification
    try {
      const booking = await this.prisma.booking.findUnique({
        where: { id },
        select: { bookingCode: true, contactName: true, contactPhone: true },
      });
      if (booking) {
        this.telegramQueue.add('send-notification', {
          type: 'BOOKING_APPROVED',
          entityId: id,
          entityType: 'BOOKING',
          data: {
            bookingCode: booking.bookingCode,
            contactName: booking.contactName,
            contactPhone: booking.contactPhone,
            actionBy: `Admin (ID: ${adminId})`,
          },
          triggerSource: 'ADMIN',
        });
      }
    } catch (err) {
      this.logger.error(`[TELEGRAM] Failed to queue notification for approval ${id}`, err);
    }

    // Invalidate KPI Cache
    await this.redis.del('admin:kpis').catch(err => this.logger.error('Redis Invalidation Failed', err));
  }

  async findAllAdmin(params: {
    page: number;
    limit: number;
    status?: BookingStatus;
    paymentStatus?: PaymentStatus;
    search?: string;
    tourId?: string;
    scheduleId?: string;
    todayOnly?: boolean;
  }) {
    const { page, limit, status, paymentStatus, search, tourId, scheduleId, todayOnly } = params;
    const skip = (page - 1) * limit;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const where: Prisma.BookingWhereInput = {
      ...(status && { status }),
      ...(paymentStatus && { paymentStatus }),
      ...(tourId && { schedule: { tourId } }),
      ...(scheduleId && { scheduleId }),
      ...(todayOnly && {
        createdAt: {
          gte: todayStart,
          lte: todayEnd,
        },
      }),
      ...(search && {
        OR: [
          { bookingCode: { contains: search } },
          { contactName: { contains: search } },
          { contactEmail: { contains: search } },
          { tourNameSnapshot: { contains: search } },
        ],
      }),
    };

    const [total, data] = await Promise.all([
      this.prisma.booking.count({ where }),
      this.prisma.booking.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
          schedule: {
            select: {
              id: true, startDate: true, endDate: true, timeSlotName: true,
              tour: { select: { id: true, name: true } }
            }
          },
          promotion: { select: { id: true, code: true } },
          payments: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            select: { method: true },
          },
        },
      }),
    ]);

    // Format S3 URLs for viewing if a slip exists
    const enhancedData = await Promise.all(
      data.map(async (booking) => {
        let presignedUrl = null;
        if (booking.paymentSlipKey) {
          try {
            presignedUrl = await this.uploadService.getPresignedUrl(booking.paymentSlipKey);
          } catch {
            this.logger.warn(`Failed to generate URL for slip ${booking.paymentSlipKey}`);
          }
        }
        return { ...booking, paymentSlipUrl: presignedUrl };
      })
    );

    return {
      data: enhancedData,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ═══════════════════════════════════════════════════════════
  // Admin: ดึงรายการรอตรวจสอบการชำระเงิน (Priority Alerts)
  // ═══════════════════════════════════════════════════════════
  async getPendingVerification() {
    const bookings = await this.prisma.booking.findMany({
      where: {
        status: BookingStatus.PENDING,
      },
      orderBy: {
        createdAt: 'asc', // Oldest first
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        schedule: {
          include: {
            tour: {
              select: {
                id: true,
                name: true,
              }
            }
          }
        }
      },
    });

    // Generate presigned URLs for payment slips
    const enhancedBookings = await Promise.all(
      bookings.map(async (booking) => {
        let paymentSlipUrl: string | null = null;
        if (booking.paymentSlipKey) {
          try {
            paymentSlipUrl = await this.uploadService.getPresignedUrl(booking.paymentSlipKey);
          } catch {
            this.logger.warn(`Failed to generate URL for slip ${booking.paymentSlipKey}`);
          }
        }
        return { ...booking, paymentSlipUrl };
      }),
    );

    return enhancedBookings;
  }

  async adminCancel(id: string, reason: string, version: number, adminId: string): Promise<void> {
    await this.prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        // 1. Atomic State Transition
        const updateResult = await tx.booking.updateMany({
          where: {
            id,
            version,
            status: { not: BookingStatus.CANCELLED },
          },
          data: {
            status: BookingStatus.CANCELLED,
            cancelledAt: new Date(),
            updatedByAdminId: adminId,
            version: { increment: 1 },
          },
        });

        if (updateResult.count === 0) {
          throw new ConflictException('รายการนี้ถูกดำเนินการไปแล้วหรือเวอร์ชันไม่ถูกต้อง');
        }

        // 2. Fetch Data
        const booking = await tx.booking.findUniqueOrThrow({
          where: { id },
          select: { scheduleId: true, totalPeople: true, promotionId: true },
        });

        // 3. Release Seats
        await tx.tourSchedule.updateMany({
          where: {
            id: booking.scheduleId,
            bookedSeats: { gte: booking.totalPeople },
          },
          data: {
            bookedSeats: { decrement: booking.totalPeople },
            version: { increment: 1 },
          },
        });

        // 4. Release Promotion
        if (booking.promotionId) {
          await tx.promotion.updateMany({
            where: {
              id: booking.promotionId,
              usedCount: { gt: 0 },
            },
            data: {
              usedCount: { decrement: 1 },
            },
          });
        }

        // 5. Audit Log
        await tx.auditLog.create({
          data: {
            actorId: adminId,
            entityType: 'Booking',
            entityId: id,
            action: 'ADMIN_CANCEL',
            afterData: { reason, status: 'CANCELLED' },
          },
        });

        // 6. Status History
        await tx.bookingStatusHistory.create({
          data: {
            bookingId: id,
            status: BookingStatus.CANCELLED,
            changedBy: adminId,
            note: `ยกเลิกโดยแอดมิน: ${reason}`,
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
      },
    );

    await this.redis.del('admin:kpis').catch(err => this.logger.error('Redis Invalidation Failed', err));
  }

  async hardDeleteBooking(id: string, adminId: string): Promise<void> {
    await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. Fetch booking to check status
      const booking = await tx.booking.findUnique({
        where: { id },
        select: { status: true, bookingCode: true },
      });

      if (!booking) {
        throw new NotFoundException('ไม่พบรายการจองนี้');
      }

      // 2. Security: Only CANCELLED bookings can be hard deleted
      if (booking.status !== BookingStatus.CANCELLED) {
        throw new BadRequestException('สามารถลบข้อมูลได้เฉพาะรายการที่ถูกยกเลิกแล้วเท่านั้น');
      }

      // 3. Delete related data that might not be cascaded (Refunds)
      await tx.refund.deleteMany({
        where: { bookingId: id },
      });

      // 4. Delete the booking (Cascade will handle Attendees and StatusHistory)
      await tx.booking.delete({
        where: { id },
      });

      // 5. Audit Log (Optional but recommended)
      await tx.auditLog.create({
        data: {
          actorId: adminId,
          entityType: 'Booking',
          entityId: id,
          action: 'HARD_DELETE',
          afterData: { bookingCode: booking.bookingCode, deletedAt: new Date() },
        },
      });
    });

    this.logger.log(`Booking ${id} was hard deleted by admin ${adminId}`);
  }
}
