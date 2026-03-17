import { Module } from '@nestjs/common';
import { PaymentVerificationService } from './payment-verification.service';
import { OmiseService } from './omise.service';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { RedisModule } from '../../shared/redis/redis.module';

@Module({
  imports: [RedisModule],
  controllers: [PaymentsController],
  providers: [PaymentVerificationService, OmiseService, PaymentsService],
  exports: [PaymentVerificationService, OmiseService, PaymentsService],
})
export class PaymentsModule {}
