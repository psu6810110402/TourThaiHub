import { Module } from '@nestjs/common';
import { PaymentVerificationService } from './payment-verification.service';
import { OmiseService } from './omise.service';
import { PaymentsController } from './payments.controller';

@Module({
  controllers: [PaymentsController],
  providers: [PaymentVerificationService, OmiseService],
  exports: [PaymentVerificationService, OmiseService],
})
export class PaymentsModule {}
