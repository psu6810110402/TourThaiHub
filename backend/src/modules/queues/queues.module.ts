import { Module, forwardRef } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { BookingProcessor } from './processors/booking.processor';
import { MassCancelProcessor } from './processors/mass_cancel.processor';
import { BookingsModule } from '../bookings/bookings.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TelegramProcessor } from './processors/telegram.processor';
import { TelegramModule } from '../../shared/telegram/telegram.module';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST') || 'localhost',
          port: parseInt(configService.get('REDIS_PORT') || '6379', 10),
          connectTimeout: 10000,
          maxRetriesPerRequest: null,
        },
        defaultJobOptions: {
          attempts: 5,
          backoff: { type: 'exponential', delay: 5000 },
          removeOnComplete: 1000,
          removeOnFail: false, // Keep failed jobs in DLQ
        },
      }),
      inject: [ConfigService],
    }),
    BullModule.registerQueue(
      { name: 'auto-cancel-queue' },
      { name: 'mass-cancel-queue' },
      { name: 'telegram-queue' }
    ),
    forwardRef(() => BookingsModule),
    TelegramModule,
  ],
  providers: [BookingProcessor, MassCancelProcessor, TelegramProcessor],
  exports: [BullModule],
})
export class QueuesModule { }
