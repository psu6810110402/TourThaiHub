import { Module, forwardRef } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { QueuesModule } from '../queues/queues.module';
import { PaymentVerificationService } from '../payments/payment-verification.service';
import { BookingSweeperService } from './booking-sweeper.service';


@Module({
  imports: [forwardRef(() => QueuesModule), ScheduleModule.forRoot()],
  controllers: [BookingsController],
  providers: [BookingsService, PaymentVerificationService, BookingSweeperService],
  exports: [BookingsService],
})
export class BookingsModule { }
