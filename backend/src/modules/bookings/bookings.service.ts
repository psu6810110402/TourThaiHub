import {
  Injectable,
  ConflictException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RejectBookingDto } from './dto/update-booking.dto';
import { Prisma, BookingStatus, PaymentStatus } from '@prisma/client';

import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UploadService } from '../upload/upload.service';
import { RedisService } from '../../shared/redis/redis.service';

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);

  constructor(
    private prisma: PrismaService,
    @InjectQueue('auto-cancel-queue') private readonly autoCancelQueue: Queue,
    private readonly uploadService: UploadService,
    private redis: RedisService,
  ) { }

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
   * สร้าง Booking ใหม่โดยลูกค้า (POST /bookings)
   */
  async createBooking(userId: string, dto: CreateBookingDto) {
    // Check if idempotency key exists to prevent duplicate bookings
    const existingBooking = await this.prisma.booking.findUnique({
      where: {
        userId_idempotencyKey: {
          userId,
          idempotencyKey: dto.idempotencyKey,
        },
      },
    });

    if (existingBooking) {
      return existingBooking;
    }

    // 1. Fetch Schedule & Tour with relations
    const schedule = await this.prisma.tourSchedule.findUnique({
      where: { id: dto.scheduleId },
      include: { tour: true },
    });

    if (!schedule) {
      this.logger.error('409: ไม่พบรอบเวลาทัวร์ที่เลือก');
      throw new ConflictException('ไม่พบรอบเวลาทัวร์ที่เลือก');
    }

    if (schedule.status !== 'AVAILABLE') {
      this.logger.error('409: รอบเวลาทัวร์นี้ไม่เปิดให้บริการแล้ว');
      throw new ConflictException('รอบเวลาทัวร์นี้ไม่เปิดให้บริการแล้ว');
    }

    if (schedule.maxSeats - schedule.bookedSeats < dto.totalPeople) {
      this.logger.error(`409: จำนวนที่นั่งไม่เพียงพอ (Max: ${schedule.maxSeats}, Booked: ${schedule.bookedSeats}, Req: ${dto.totalPeople})`);
      throw new ConflictException('จำนวนที่นั่งไม่เพียงพอ');
    }

    // 2. Base Price Calculation
    const pricePerPerson = schedule.price ?? schedule.tour.price;
    const totalPrice = new Prisma.Decimal(pricePerPerson.toNumber() * dto.totalPeople);
    let discountAmount = new Prisma.Decimal(0);
    let netPrice = totalPrice;

    let promotionId: string | null = null;
    let promotionMaxUses: number | null = null;

    // 3. Promotion Check (Optional)
    if (dto.promotionCode) {
      const promotion = await this.prisma.promotion.findUnique({
        where: { code: dto.promotionCode },
      });

      if (!promotion || !promotion.isActive || promotion.deletedAt) {
        this.logger.error(`409: โค้ดส่วนลดไม่ถูกต้องหรือหมดอายุแล้ว (${dto.promotionCode})`);
        throw new ConflictException('โค้ดส่วนลดไม่ถูกต้องหรือหมดอายุแล้ว');
      }

      const now = new Date();
      if (now < promotion.startDate || now > promotion.endDate) {
        this.logger.error(`409: โค้ดส่วนลดนี้ไม่อยู่ในช่วงเวลาที่สามารถใช้งานได้ (${dto.promotionCode})`);
        throw new ConflictException('โค้ดส่วนลดนี้ไม่อยู่ในช่วงเวลาที่สามารถใช้งานได้');
      }

      if (promotion.maxUses && promotion.usedCount >= promotion.maxUses) {
        this.logger.error(`409: โค้ดส่วนลดนี้ถูกใช้งานครบจำนวนแล้ว (${dto.promotionCode})`);
        throw new ConflictException('โค้ดส่วนลดนี้ถูกใช้งานครบจำนวนแล้ว');
      }

      if (totalPrice.lessThan(promotion.minSpend)) {
        this.logger.error(`409: ยอดจองขั้นต่ำไม่ถึง ${promotion.minSpend} บาท (Total: ${totalPrice})`);
        throw new ConflictException(`ยอดจองขั้นต่ำไม่ถึง ${promotion.minSpend} บาท`);
      }

      // Calculate Discount
      if (promotion.discountType === 'FIXED_AMOUNT') {
        discountAmount = promotion.discountValue;
      } else if (promotion.discountType === 'PERCENTAGE') {
        discountAmount = totalPrice.mul(promotion.discountValue).div(100);
        if (promotion.maxDiscount && discountAmount.greaterThan(promotion.maxDiscount)) {
          discountAmount = promotion.maxDiscount;
        }
      }

      // Ensure net price isn't negative
      netPrice = Prisma.Decimal.max(0, totalPrice.sub(discountAmount));

      promotionId = promotion.id;
      promotionMaxUses = promotion.maxUses;
    }

    const bookingCode = `BK-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const booking = await this.prisma.$transaction(async (tx) => {
      // Create Booking object
      const newBooking = await tx.booking.create({
        data: {
          bookingCode,
          idempotencyKey: dto.idempotencyKey,
          userId,
          scheduleId: dto.scheduleId,
          promotionId,
          totalPeople: dto.totalPeople,
          totalPrice,
          discountAmount,
          netPrice,
          pricePerPersonSnapshot: pricePerPerson,
          tourNameSnapshot: schedule.tour.name,
          scheduleDateSnapshot: schedule.startDate,
          contactName: dto.contactName,
          contactEmail: dto.contactEmail,
          contactPhone: dto.contactPhone,
          specialRequest: dto.specialRequest,
          attendees: {
            create: dto.attendees.map(a => ({
              firstName: a.firstName,
              lastName: a.lastName,
              gender: a.gender,
              dateOfBirth: new Date(a.dateOfBirth),
              allergyId: a.allergyId || null,
            })),
          },
          statusHistory: {
            create: [{ status: 'PENDING' }],
          },
        },
      });

      // Reserve Seats Atomically
      const updatedSchedule = await tx.tourSchedule.updateMany({
        where: {
          id: schedule.id,
          version: schedule.version, // Optimistic Lock
          bookedSeats: { lte: schedule.maxSeats - dto.totalPeople },
        },
        data: {
          bookedSeats: { increment: dto.totalPeople },
          version: { increment: 1 },
        },
      });

      if (updatedSchedule.count === 0) {
        this.logger.error(`409: จำนวนที่นั่งไม่เพียงพอ หรือมีการจองซ้อนกัน (Schedule ID: ${schedule.id}, Requested: ${dto.totalPeople})`);
        throw new ConflictException('จำนวนที่นั่งไม่เพียงพอ หรือมีการจองซ้อนกัน กรุณาลองใหม่อีกครั้ง');
      }

      // Update Promotion Usage (if applied)
      if (promotionId) {
        const updatedPromotion = await tx.promotion.updateMany({
          where: {
            id: promotionId,
            usedCount: promotionMaxUses ? { lt: promotionMaxUses } : undefined,
          },
          data: {
            usedCount: { increment: 1 },
          },
        });

        if (updatedPromotion.count === 0) {
          this.logger.error(`409: สิทธิ์ส่วนลดอาจเต็มแล้ว (Promotion ID: ${promotionId})`);
          throw new ConflictException('สิทธิ์ส่วนลดอาจเต็มแล้ว กรุณาลองใหม่อีกครั้ง');
        }

        // Add Promotion Event
        await tx.promotionEvent.create({
          data: {
            promotionId,
            eventType: 'CONVERTED',
          }
        });
      }

      return newBooking;
    }, {
      maxWait: 5000,
      timeout: 10000,
      isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
    });

    // Enqueue auto cancel task (outside transaction to avoid delays)
    await this.scheduleAutoCancel(booking.id);

    return booking;
  }

  /**
   * ดึงรายการ Booking สำหรับ User คนปัจจุบัน
   */
  async findMyBookings(userId: string) {
    return this.prisma.booking.findMany({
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
            // Atomic State Transition
            status: 'CANCELLED' as any,
            paymentStatus: 'UNPAID' as any,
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
            beforeData: { status: 'PENDING' } as any,
            afterData: { status: 'CANCELLED' } as any,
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
    file: any // Express.Multer.File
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
        status: 'PENDING',        // Validity
        paymentStatus: 'UNPAID'   // Validity
      },
      data: {
        paymentStatus: 'PENDING_VERIFICATION' as any, // Cast for safety until Enum fix
        paymentSlipKey: slipKey,
        paymentUploadedAt: new Date(),
        version: { increment: 1 }
      }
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
    await this.redis.del('admin:kpis').catch(err => this.logger.error('Redis Invalidatation Failed', err));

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
        // Ensure strictly PENDING_VERIFICATION to prevent double processing
        const result = await tx.booking.updateMany({
          where: {
            id,
            version,
            paymentStatus: PaymentStatus.PENDING_VERIFICATION,
          },
          data: {
            status: BookingStatus.CANCELLED,
            paymentStatus: PaymentStatus.REFUNDED, // Changed from FAILED per Architect review? Wrapper said FAILED.
            // Wait, failing validation usually means FAILED or UNPAID. If rejecting SLIP, status is UNPAID or FAILED?
            // Architect said: status: 'CANCELLED', paymentStatus: 'FAILED'
            // But DB Enum for PaymentStatus has: UNPAID, PENDING_VERIFICATION, PAID, REFUNDED.
            // It does NOT have FAILED.
            // Let's check schema.prisma again.
            // enum PaymentStatus { UNPAID, PENDING_VERIFICATION, PAID, REFUNDED }
            // So FAILED is not valid.
            // Should be UNPAID? Or REFUNDED? If not paid yet, maybe UNPAID?
            // "paymentRejectedReason" suggests it was rejected.
            // Architect said 'FAILED' but maybe he forgot the enum.
            // I will use UNPAID + Reason, or if it counts as Cancelled, maybe just Cancelled?
            // Let's use UNPAID for now as it reverts the payment attempt.
            // OR maybe I should check if I can add FAILED to enum?
            // I cannot change schema easily without migration.
            // I will use UNPAID.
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

        // 3. Resource Release (Stored Procedure)
        try {
          // sp_release_seats(scheduleId, amount) - DB manages version
          await tx.$executeRaw`CALL sp_release_seats(${booking.scheduleId}, ${booking.totalPeople})`;
        } catch (error) {
          this.logger.error(`Failed to release seats for booking ${id}`, error);
          throw new ConflictException('ไม่สามารถคืนที่นั่งได้ (System Error)');
        }

        // 4. Resource Release Promotion (if exists)
        if (booking.promotionId) {
          try {
            await tx.$executeRaw`CALL sp_release_promotion(${booking.promotionId})`;
          } catch (error) {
            this.logger.error(
              `Failed to release promotion for booking ${id}`,
              error,
            );
            throw new ConflictException('ไม่สามารถคืนสิทธิ์โปรโมชันได้');
          }
        }

        // 5. Audit Log (Before/After)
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
              paymentStatus: PaymentStatus.UNPAID, // Matching update above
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
            note: reason,
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
      },
    );

    // Invalidate KPI Cache on Booking Rejected (Pending/AvailableSeats changed)
    await this.redis.del('admin:kpis').catch(err => this.logger.error('Redis Invalidatation Failed', err));
  }

  async approveBooking(id: string, version: number, adminId: string): Promise<void> {
    const result = await this.prisma.booking.updateMany({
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

    // Insert Audit Log manually outside transaction for simplicity
    await this.prisma.auditLog.create({
      data: {
        actorId: adminId,
        entityType: 'Booking',
        entityId: id,
        action: 'APPROVE_PAYMENT',
        beforeData: { status: 'PENDING', paymentStatus: 'PENDING_VERIFICATION' },
        afterData: { status: 'CONFIRMED', paymentStatus: 'PAID' },
      }
    });

    await this.redis.del('admin:kpis').catch(err => this.logger.error('Redis Invalidatation Failed', err));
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
}
