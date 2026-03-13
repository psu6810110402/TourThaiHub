import { Module, forwardRef } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { Decimal } from '@prisma/client/runtime/library';
import { calcPercentDiscount, calcNetPrice, toNumber } from '../../shared/utils/money.util';
import { QueuesModule } from '../queues/queues.module';
import { PaymentVerificationService } from '../payments/payment-verification.service';
import { BookingSweeperService } from './booking-sweeper.service';
import { UploadModule } from '../upload/upload.module';
import { PaymentsModule } from '../payments/payments.module';


@Module({
  imports: [
    QueuesModule,
    UploadModule,
    PaymentsModule,
  ],
  controllers: [BookingsController],
  providers: [BookingsService, PaymentVerificationService, BookingSweeperService],
  exports: [BookingsService],
})
export class BookingsModule { }
