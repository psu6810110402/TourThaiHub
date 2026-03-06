import { Module, forwardRef } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { QueuesModule } from '../queues/queues.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
  imports: [forwardRef(() => QueuesModule), PaymentsModule],
  controllers: [BookingsController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}
