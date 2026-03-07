import { Module, forwardRef } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { QueuesModule } from '../queues/queues.module';
import { PaymentVerificationService } from '../payments/payment-verification.service';


@Module({
  imports: [forwardRef(() => QueuesModule)],
  controllers: [BookingsController],
  providers: [BookingsService, PaymentVerificationService],
  exports: [BookingsService],
})
export class BookingsModule { }
