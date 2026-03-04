import {
  Injectable,
  ConflictException,
  NotFoundException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { RejectBookingDto } from './dto/update-booking.dto';
import { Prisma, BookingStatus, PaymentStatus, ScheduleStatus } from '@prisma/client';

import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { UploadService } from '../upload/upload.service';
import { RedisService } from '../../shared/redis/redis.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);

  constructor(
    private prisma: PrismaService,
    @InjectQueue('auto-cancel-queue') private readonly autoCancelQueue: Queue,
    private readonly uploadService: UploadService,
    private redis: RedisService,
    private readonly notificationsService: NotificationsService,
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
    const booking = await this.withRetry<{ id: string, bookingCode: string }>(() =>
      this.prisma.$transaction(
        async (tx: Prisma.TransactionClient) => {
          // 1. Fetch Schedule + Tour (S1: Server-side pricing)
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

          if (schedule.startDate < new Date()) {
            throw new ConflictException('รอบทัวร์นี้เลยกำหนดแล้ว');
          }

          // Validate attendees count matches totalPeople
          if (attendees.length !== totalPeople) {
            throw new ConflictException(
              `จำนวนผู้เดินทาง (${attendees.length}) ไม่ตรงกับจำนวนที่ระบุ (${totalPeople})`,
            );
          }

          // ── S6: Atomic Seat Reservation ──
          const seatResult = await tx.tourSchedule.updateMany({
            where: {
              id: scheduleId,
              bookedSeats: { lte: schedule.maxSeats - totalPeople }, // Guard: prevent overselling
            },
            data: {
              bookedSeats: { increment: totalPeople },
              version: { increment: 1 },
            },
          });

          if (seatResult.count === 0) {
            const remaining = schedule.maxSeats - schedule.bookedSeats;
            throw new ConflictException(
              `ที่นั่งไม่เพียงพอ (เหลือ ${remaining} ที่นั่ง)`,
            );
          }

          // ── S1: Server-side Price Calculation ──
          // Use schedule-specific price if available, otherwise fall back to tour price
          const pricePerPerson = schedule.price
            ? Number(schedule.price)
            : Number(schedule.tour.price);
          const totalPrice = pricePerPerson * totalPeople;

          // ── Apply Promotion (if provided) ──
          let discountAmount = 0;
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

            // Calculate discount
            if (promotion.discountType === 'PERCENTAGE') {
              discountAmount = (totalPrice * Number(promotion.discountValue)) / 100;
              if (promotion.maxDiscount) {
                discountAmount = Math.min(discountAmount, Number(promotion.maxDiscount));
              }
            } else {
              // FIXED amount
              discountAmount = Number(promotion.discountValue);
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

          const netPrice = Math.max(totalPrice - discountAmount, 0);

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
              scheduleDateSnapshot: schedule.startDate,
              contactName,
              contactPhone,
              contactEmail,
              specialRequest: specialRequest ?? null,
              status: BookingStatus.PENDING,
              paymentStatus: PaymentStatus.UNPAID,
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

    // FT2: Schedule Auto-Cancel (15 min timeout)
    await this.scheduleAutoCancel(booking.id);

    // S7: Redis Idempotency Cache (TTL 24h)
    await this.redis
      .set(redisKey, booking.id, 'EX', 86400)
      .catch((err) => this.logger.error('Redis idempotency set failed', err));

    // FT: Send Notification
    await this.notificationsService.createNotification(
      userId,
      'สร้างรายการจองสำเร็จ',
      `หมายเลขการจอง ${booking.bookingCode} ของคุณถูกสร้างแล้ว กรุณาชำระเงินภายในเวลาที่กำหนด`,
      'SUCCESS',
      `/bookings/${booking.id}`
    );

    // Invalidate KPI Cache
    await this.redis
      .del('admin:kpis')
      .catch((err) => this.logger.error('Redis Invalidation Failed', err));

    return booking;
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

    const pricePerPerson = schedule.price
      ? Number(schedule.price)
      : Number(schedule.tour.price);
    const subtotal = pricePerPerson * totalPeople;

    let discount = 0;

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
            discount = (subtotal * Number(promotion.discountValue)) / 100;
            if (promotion.maxDiscount) {
              discount = Math.min(discount, Number(promotion.maxDiscount));
            }
          } else {
            discount = Number(promotion.discountValue);
          }
        }
      }
    }

    const totalPrice = Math.max(subtotal - discount, 0);

    return {
      subtotal,
      discount,
      totalPrice,
      pricePerPerson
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
  async findMyBookings(userId: string, params?: { page?: number; limit?: number; status?: BookingStatus }) {
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.BookingWhereInput = {
      userId,
      ...(params?.status && { status: params.status }),
    };

    const [total, data] = await Promise.all([
      this.prisma.booking.count({ where }),
      this.prisma.booking.findMany({
        where,
        skip,
        take: limit,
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
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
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

    if (role !== 'ADMIN' && booking.userId !== userId) {
      throw new ConflictException('คุณไม่มีสิทธิ์เข้าถึงข้อมูลการจองนี้');
    }

    return booking;
  }

  // ── Customer: Cancel Booking ──
  async cancelBooking(id: string, userId: string) {
    await this.prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        // 1. Find Booking & Check Ownership
        const booking = await tx.booking.findUnique({
          where: { id },
          select: {
            id: true,
            userId: true,
            status: true,
            paymentStatus: true,
            version: true,
            scheduleId: true,
            totalPeople: true,
            promotionId: true,
          }
        });

        if (!booking) {
          throw new NotFoundException('ไม่พบรายการจองนี้');
        }

        if (booking.userId !== userId) {
          throw new ConflictException('คุณไม่มีสิทธิ์ยกเลิกรายการจองนี้');
        }

        // 2. State Validation
        // Customer can only cancel if it's PENDING and UNPAID.
        // Once paid or verified, they cannot cancel themselves via this endpoint 
        // (usually requires admin or special refund process).
        if (booking.status !== BookingStatus.PENDING || booking.paymentStatus !== PaymentStatus.UNPAID) {
          throw new ConflictException('ไม่สามารถยกเลิกรายการจองในสถานะนี้ได้');
        }

        // 3. Status Update (Optimistic Lock)
        const result = await tx.booking.updateMany({
          where: {
            id,
            version: booking.version,
            status: BookingStatus.PENDING,
            paymentStatus: PaymentStatus.UNPAID
          },
          data: {
            status: BookingStatus.CANCELLED,
            cancelledAt: new Date(),
            version: { increment: 1 }
          }
        });

        if (result.count === 0) {
          throw new ConflictException('ข้อมูลมีการเปลี่ยนแปลง กรุณาลองใหม่อีกครั้ง');
        }

        // 4. Return Seats
        await tx.tourSchedule.update({
          where: { id: booking.scheduleId },
          data: {
            bookedSeats: { decrement: booking.totalPeople },
            version: { increment: 1 }
          }
        });

        // 5. Return Promotion Quota
        if (booking.promotionId) {
          await tx.promotion.updateMany({
            where: {
              id: booking.promotionId,
              usedCount: { gt: 0 }
            },
            data: {
              usedCount: { decrement: 1 }
            }
          });
        }

        // 6. Audit & History
        await tx.auditLog.create({
          data: {
            actorId: userId,
            entityType: 'Booking',
            entityId: id,
            action: 'CUSTOMER_CANCEL_BOOKING',
            beforeData: { status: booking.status },
            afterData: { status: BookingStatus.CANCELLED }
          }
        });

        await tx.bookingStatusHistory.create({
          data: {
            bookingId: id,
            status: BookingStatus.CANCELLED,
            changedBy: userId,
            note: 'ลูกค้ายกเลิกรายการเอง'
          }
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted
      }
    );

    // Invalidate Cache
    await this.redis.del('admin:kpis').catch(err => this.logger.error('Redis Invalidation Failed', err));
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
    const slipKey = await this.uploadService.uploadFile(file);

    // 2. Optimistic Lock Update
    // Ensure booking belongs to user, matches version, and is in valid state
    const result = await this.prisma.booking.updateMany({
      where: {
        id: bookingId,
        userId: userId,           // Security: Owner check
        version: currentVersion,  // Security: Optimistic Lock
        status: BookingStatus.PENDING,
        paymentStatus: PaymentStatus.UNPAID,
      },
      data: {
        paymentStatus: PaymentStatus.PENDING_VERIFICATION,
        paymentSlipKey: slipKey,
        paymentUploadedAt: new Date(),
        version: { increment: 1 },
      },
    });

    if (result.count === 0) {
      // Rollback: Delete file from S3 to avoid garbage
      await this.uploadService.deleteFile(slipKey);
      throw new ConflictException(
        'ไม่สามารถอัปโหลดสลิปได้ ข้อมูลบิลอาจถูกยกเลิก หรือมีการเปลี่ยนแปลงไปแล้ว (Version Mismatch)'
      );
    }

    // 3. Queue Logic: No need to delete job manually. 
    // The Processor will check status and see 'PENDING_VERIFICATION' (or not 'PENDING') and skip cancellation.

    // Invalidate KPI Cache on Payment Uploaded (Pending Verification increased)
    await this.redis.del('admin:kpis').catch(err => this.logger.error('Redis Invalidation Failed', err));

    return { success: true, message: 'อัปโหลดสลิปสำเร็จ รอแอดมินตรวจสอบ' };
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
            paymentStatus: PaymentStatus.PENDING_VERIFICATION,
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
            'ข้อมูลบิลนี้ถูกทำรายการโดยแอดมินท่านอื่นไปแล้ว หรือสถานะไม่ถูกต้อง กรุณารีเฟรช',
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
            paymentStatus: PaymentStatus.PENDING_VERIFICATION,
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
            'ไม่สามารถอนุมัติได้ ข้อมูลเวอร์ชันไม่ตรงกัน หรือรายการถูกจัดการไปแล้ว',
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

    // FT: Send Notification inside outer scope (not blocking transaction)
    const bookingInfo = await this.prisma.booking.findUnique({
      where: { id },
      select: { userId: true, bookingCode: true }
    });

    if (bookingInfo) {
      await this.notificationsService.createNotification(
        bookingInfo.userId,
        'อนุมัติการชำระเงินเรียบร้อย',
        `การชำระเงินสำหรับรายการจอง ${bookingInfo.bookingCode} ได้รับการอนุมัติแล้ว`,
        'SUCCESS',
        `/bookings/${id}`
      );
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
  }) {
    const { page, limit, status, paymentStatus, search } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.BookingWhereInput = {
      ...(status && { status }),
      ...(paymentStatus && { paymentStatus }),
      ...(search && {
        OR: [
          { bookingCode: { contains: search } },
          { user: { email: { contains: search } } },
          { contactName: { contains: search } },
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
          promotion: { select: { id: true, code: true } }
        },
      }) as Promise<any[]>,
    ]);

    // Format S3 URLs for viewing if a slip exists
    const enhancedData = await Promise.all(
      data.map(async (booking: any) => {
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
}
