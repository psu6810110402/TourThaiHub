import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { BookingStatus, PaymentStatus, ScheduleStatus } from '@prisma/client';

@Processor('mass-cancel-queue')
export class MassCancelProcessor extends WorkerHost {
  private readonly logger = new Logger(MassCancelProcessor.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job<{ scheduleId: string; adminId: string; reason: string }>): Promise<any> {
    const { scheduleId, adminId, reason } = job.data;
    this.logger.log(`Starting mass cancellation for schedule ${scheduleId}`);

    // 1. Fetch all bookings for this schedule that are PENDING or CONFIRMED
    const bookings = await this.prisma.booking.findMany({
      where: {
        scheduleId,
        status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
      },
      select: { id: true, paymentStatus: true, totalPeople: true, promotionId: true }
    });

    if (bookings.length === 0) {
      this.logger.log(`No active bookings found for schedule ${scheduleId}`);
      await job.updateProgress(100);
      return { status: 'completed', message: 'No bookings to cancel' };
    }

    let processedCount = 0;
    const total = bookings.length;

    // 2. Loop through and cancel each safely
    for (const booking of bookings) {
      try {
        await this.prisma.$transaction(async (tx) => {
           // Decide new payment status: Refund if already paid, Unpaid if unverified
           const isPaid = booking.paymentStatus === PaymentStatus.PAID;
           const newPaymentStatus = isPaid ? PaymentStatus.REFUNDED : PaymentStatus.UNPAID;

           await tx.booking.update({
             where: { id: booking.id },
             data: {
               status: BookingStatus.CANCELLED,
               paymentStatus: newPaymentStatus,
               paymentRejectedReason: isPaid ? 'Scheduled Cancelled - Awaiting Refund' : reason,
               cancelledAt: new Date(),
               updatedByAdminId: adminId,
               version: { increment: 1 }
             }
           });

           // Free Seats
           await tx.$executeRaw`CALL sp_release_seats(${scheduleId}, ${booking.totalPeople})`;
           
           // Free Promotion 
           if (booking.promotionId) {
             await tx.$executeRaw`CALL sp_release_promotion(${booking.promotionId})`;
           }

           // Create AuditLog
           await tx.auditLog.create({
             data: {
               actorId: adminId,
               entityType: 'Booking',
               entityId: booking.id,
               action: 'MASS_CANCEL',
               afterData: { note: 'Mass cancelled due to Tour Cancellation', reason }
             }
           });
        });

      } catch (err) {
        this.logger.error(`Failed to cancel booking ${booking.id} during mass cancel:`, err);
        // We do not throw here! We want to continue cancelling the rest of the bookings.
        // A real system would push to a DLQ (Dead Letter Queue) tbl.
      }

      processedCount++;
      // Update Job Progress 0-100
      const progress = Math.floor((processedCount / total) * 100);
      await job.updateProgress(progress);
    }

    // 3. Update the Schedule status itself
    await this.prisma.tourSchedule.update({
      where: { id: scheduleId },
      data: { status: ScheduleStatus.CANCELLED, deletedAt: new Date() }
    });

    this.logger.log(`Completed mass cancellation for schedule ${scheduleId}`);
    return { status: 'completed', processedCount, total };
  }
}
