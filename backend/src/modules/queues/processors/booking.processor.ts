import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { BookingsService } from '../../bookings/bookings.service';

@Processor('auto-cancel-queue', { concurrency: 5 })
export class BookingProcessor extends WorkerHost {
  private readonly logger = new Logger(BookingProcessor.name);

  constructor(private readonly bookingsService: BookingsService) {
    super();
  }

  async process(job: Job<{ bookingId: string }>) {
    this.logger.log(`[Job ${job.id}] Started Auto-Cancel for Booking: ${job.data.bookingId}`);
    
    // Delegate state transition and DB transaction to service
    await this.bookingsService.systemCancel(job.data.bookingId);
    
    return { success: true, message: 'Auto-cancel processed successfully or gracefully skipped' };
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, error: Error) {
    this.logger.error(`[Job ${job.id}] Failed (Attempt ${job.attemptsMade}/${job.opts.attempts}): ${error.message}`);
    
    // Alert logic for DLQ
    if (job.attemptsMade >= (job.opts.attempts || 1)) {
      this.logger.error(`🚨 DLQ ALERT: Booking ID ${job.data.bookingId} requires manual intervention!`);
      // Future: Integrate with Slack/Discord webhook or Email service
    }
  }

  @OnWorkerEvent('stalled')
  onStalled(jobId: string) {
    this.logger.warn(`⚠️ STALLED JOB DETECTED: Job ${jobId} was stalled and has been moved back to waiting.`);
  }
}
