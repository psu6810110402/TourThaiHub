import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../../../prisma/prisma.service';
import { TelegramService, TelegramErrorType } from '../../../shared/telegram/telegram.service';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../../shared/redis/redis.service';
import { BookingCreatedTemplate } from '../../../shared/telegram/templates/booking-created.template';
import { PaymentUploadedTemplate } from '../../../shared/telegram/templates/payment-uploaded.template';
import { BookingStatusTemplate } from '../../../shared/telegram/templates/booking-status.template';
import { ContactInquiryTemplate } from '../../../shared/telegram/templates/contact-inquiry.template';
import { RefundRequestedTemplate } from '../../../shared/telegram/templates/refund-requested.template';
import * as crypto from 'crypto';

export interface TelegramJobPayload {
  type: 'BOOKING_CREATED' | 'PAYMENT_UPLOADED' | 'BOOKING_APPROVED' | 'BOOKING_REJECTED' | 'CONTACT_INQUIRY' | 'REFUND_REQUESTED';
  entityId: string;
  entityType: 'BOOKING' | 'CONTACT';
  data: any;
  triggerSource?: string;
}

@Processor('telegram-queue')
export class TelegramProcessor extends WorkerHost {
  private readonly logger = new Logger(TelegramProcessor.name);
  private readonly templates = {
    BOOKING_CREATED: new BookingCreatedTemplate(),
    PAYMENT_UPLOADED: new PaymentUploadedTemplate(),
    BOOKING_APPROVED: new BookingStatusTemplate('BOOKING_APPROVED'),
    BOOKING_REJECTED: new BookingStatusTemplate('BOOKING_REJECTED'),
    CONTACT_INQUIRY: new ContactInquiryTemplate(),
    REFUND_REQUESTED: new RefundRequestedTemplate(),
  };

  constructor(
    private readonly prisma: PrismaService,
    private readonly telegramService: TelegramService,
    private readonly configService: ConfigService,
    private readonly redis: RedisService,
  ) {
    super();
  }

  async process(job: Job<TelegramJobPayload>): Promise<any> {
    const { type, entityId, entityType, data, triggerSource } = job.data;
    const idempotencyKey = crypto
      .createHash('sha256')
      .update(`${entityId}:${type}`)
      .digest('hex');

    const lockKey = `telegram:lock:${idempotencyKey}`;
    const acquired = await this.redis.set(lockKey, '1', 'EX', 60, 'NX');

    if (!acquired) {
      this.logger.warn(`Job ${job.id} skipped due to concurrent processing lock.`);
      return;
    }

    try {
      // Check existing log
      const existingLog = await this.prisma.notificationLog.findUnique({
        where: { idempotencyKey },
      });

      if (existingLog?.status === 'SENT') {
        this.logger.log(`Notification ${idempotencyKey} already sent.`);
        return;
      }

      const recipientsStr = this.configService.get<string>('TELEGRAM_RECIPIENTS') || '[]';
      let recipients: string[] = [];
      try {
        recipients = JSON.parse(recipientsStr);
        if (!Array.isArray(recipients)) {
          // Fallback if it's a single string
          recipients = [recipientsStr];
        }
      } catch {
        recipients = [recipientsStr];
      }

      const template = this.templates[type];
      if (!template) {
        throw new Error(`No template found for type: ${type}`);
      }

      const message = template.formatMessage(data);
      const startTime = Date.now();

      // For simplicity in this iteration, we loop through recipients. 
      // In a more complex setup, each recipient could be a separate job.
      let overallStatus = 'SENT';
      const results = [];

      for (const recipient of recipients) {
        try {
          const result = await this.telegramService.sendMessage(recipient, message);
          results.push({ recipient, status: 'SENT', messageId: result?.message_id });
        } catch (error) {
          overallStatus = 'PARTIAL';
          results.push({ recipient, status: 'FAILED', error: error.message });
          
          const errorType = this.telegramService.classifyError(error);
          if (errorType === TelegramErrorType.TEMPORARY && job.attemptsMade < 5) {
            // Throwing will trigger BullMQ retry for the WHOLE job
            // This isn't perfect for multi-recipient (some might get duplicates)
            // but is the robust retry mechanism we spec'd.
            throw error;
          }
        }
      }

      const processingTimeMs = Date.now() - startTime;

      // Update or Create Log
      await this.prisma.notificationLog.upsert({
        where: { idempotencyKey },
        create: {
          type,
          entityId,
          entityType,
          idempotencyKey,
          recipient: recipients.join(','),
          payload: data as any,
          message,
          status: overallStatus,
          attempts: job.attemptsMade + 1,
          processingTimeMs,
          triggerSource,
          sentAt: new Date(),
        },
        update: {
          status: overallStatus,
          attempts: job.attemptsMade + 1,
          processingTimeMs,
          sentAt: overallStatus === 'SENT' ? new Date() : undefined,
        },
      });

      return { success: true, results };
    } catch (error) {
      this.logger.error(`Failed to process telegram job ${job.id}: ${error.message}`);
      
      const errorType = this.telegramService.classifyError(error);
      const isFinalAttempt = job.attemptsMade >= 4; // 0-indexed attempts

      // Log failure in DB
      await this.prisma.notificationLog.upsert({
        where: { idempotencyKey },
        create: {
          type,
          entityId,
          entityType,
          idempotencyKey,
          recipient: 'ERROR_FLOW',
          payload: data as any,
          status: 'FAILED',
          errorMessage: error.message,
          attempts: job.attemptsMade + 1,
          triggerSource,
        },
        update: {
          status: isFinalAttempt ? 'FAILED' : 'PENDING',
          errorMessage: error.message,
          attempts: job.attemptsMade + 1,
        },
      });

      if (isFinalAttempt || errorType === TelegramErrorType.PERMANENT) {
        // Move to DLQ logic (Manual logging since BullMQ handles its own failure state)
        await this.prisma.notificationLogDLQ.create({
          data: {
            notificationLogId: null, // We could link this if we had the ID
            originalJobData: job.data as any,
            error: error.message,
            attempts: job.attemptsMade + 1,
          },
        });
        
        if (errorType === TelegramErrorType.PERMANENT) {
             // Don't throw if it's permanent, we don't want BullMQ to retry
             return { success: false, reason: 'PERMANENT_ERROR', message: error.message };
        }
      }

      throw error; // Rethrow for BullMQ retry if temporary
    } finally {
      await this.redis.del(lockKey);
    }
  }
}
