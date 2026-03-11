import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { BookingStatus, PaymentStatus, Prisma } from '@prisma/client';
import { RedisService } from '../../shared/redis/redis.service';

/**
 * Cron Sweeper — Backup สำหรับ BullMQ Auto-Cancel
 *
 * กวาดหา Booking ที่ status=PENDING และ paymentExpiresAt < NOW()
 * กรณี Redis ล่ม / BullMQ Worker พัง → booking จะไม่ค้างที่นั่งตลอดกาล
 */
@Injectable()
export class BookingSweeperService {
  private readonly logger = new Logger(BookingSweeperService.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async sweepExpiredBookings() {
    const now = new Date();

    // ค้นหา booking ที่หมดเวลาชำระ
    const expiredBookings = await this.prisma.booking.findMany({
      where: {
        status: BookingStatus.PENDING,
        paymentExpiresAt: { lt: now },
        paymentStatus: { in: [PaymentStatus.UNPAID, PaymentStatus.PENDING_VERIFICATION] },
      },
      select: {
        id: true,
        scheduleId: true,
        totalPeople: true,
        promotionId: true,
        version: true,
      },
      take: 50, // batch limit กัน overload
    });

    if (expiredBookings.length === 0) return;

    this.logger.log(`[Sweeper] Found ${expiredBookings.length} expired bookings to cancel`);

    for (const booking of expiredBookings) {
      try {
        await this.cancelExpiredBooking(booking);
      } catch (err) {
        this.logger.error(`[Sweeper] Failed to cancel booking ${booking.id}`, err);
      }
    }

    // Invalidate KPI cache if any bookings were cancelled
    await this.redis.del('admin:kpis').catch(() => {});
  }

  private async cancelExpiredBooking(booking: {
    id: string;
    scheduleId: string;
    totalPeople: number;
    promotionId: string | null;
    version: number;
  }) {
    await this.prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        // Atomic state change (idempotent — won't cancel if already processed)
        const result = await tx.booking.updateMany({
          where: {
            id: booking.id,
            version: booking.version,
            status: BookingStatus.PENDING,
          },
          data: {
            status: BookingStatus.CANCELLED,
            paymentStatus: PaymentStatus.UNPAID,
            cancelledAt: new Date(),
            version: { increment: 1 },
          },
        });

        if (result.count === 0) {
          return; // Already processed by BullMQ or admin
        }

        // Release seats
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

        // Release promotion
        if (booking.promotionId) {
          await tx.promotion.updateMany({
            where: { id: booking.promotionId, usedCount: { gt: 0 } },
            data: { usedCount: { decrement: 1 } },
          });
        }

        // Audit
        await tx.bookingStatusHistory.create({
          data: {
            bookingId: booking.id,
            status: BookingStatus.CANCELLED,
            changedBy: null,
            note: 'ระบบยกเลิกอัตโนมัติ (Cron Sweeper — หมดเวลาชำระเงิน)',
          },
        });

        this.logger.log(`[Sweeper] Cancelled booking ${booking.id}`);
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
        maxWait: 5000,
        timeout: 10000,
      },
    );
  }
}
