import { Body, Controller, Post, Param, Get, Headers, BadRequestException, Logger } from '@nestjs/common';
import { OmiseService } from './omise.service';
import { PaymentsService } from './payments.service';
import { Decimal } from '@prisma/client/runtime/library';
import { PrismaService } from '../../prisma/prisma.service';
import { BookingStatus, PaymentStatus, Prisma } from '@prisma/client';

@Controller('payments')
export class PaymentsController {
  private readonly logger = new Logger(PaymentsController.name);

  constructor(
    private readonly omiseService: OmiseService,
    private readonly paymentsService: PaymentsService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('promptpay/source')
  async createPromptpaySource(@Body() body: { amount: number }) {
    if (!body.amount) throw new BadRequestException('Amount is required (THB)');
    const source = await this.omiseService.createPromptPaySource(new Decimal(body.amount));
    return source;
  }

  @Post('charge')
  async createCharge(
    @Body() body: { amount: number; sourceOrToken: string; isToken: boolean; bookingId: string },
    @Headers('x-idempotency-key') idempotencyKey: string
  ) {
    if (!idempotencyKey) {
      throw new BadRequestException('X-Idempotency-Key header is required');
    }
    
    if (!body.amount || !body.sourceOrToken || !body.bookingId) {
      throw new BadRequestException('Missing required charge parameters');
    }

    return await this.paymentsService.createCharge(idempotencyKey, body);
  }

  @Get('charge/:chargeId')
  async getChargeStatus(@Param('chargeId') chargeId: string) {
    const chargeInfo = await this.omiseService.getCharge(chargeId);
    return chargeInfo;
  }
  
  @Get('sync-status/:chargeId')
  async syncStatus(@Param('chargeId') chargeId: string) {
    return await this.paymentsService.syncPaymentStatus(chargeId);
  }

  /**
   * Webhook สำหรับ Omise — ยืนยัน charge จริงก่อน update booking
   * Flow: receive → retrieve charge → verify status/amount/currency → atomic update
   */
  @Post('webhook')
  async handleOmiseWebhook(@Body() body: any, @Headers('x-omise-signature') signature: string) {
    // TODO: IP Whitelisting — อนุญาตเฉพาะ IP ของ Omise

    if (body.key !== 'charge.complete') {
      return { status: 'ignored', reason: 'not charge.complete' };
    }

    const chargeData = body.data;
    const bookingId = chargeData?.metadata?.bookingId;

    if (!chargeData?.id || !bookingId) {
      this.logger.warn('[Webhook] Missing charge ID or bookingId');
      return { status: 'error', reason: 'missing data' };
    }

    // ── Step 1: Retrieve charge from Omise (ยืนยันจริง) ──
    const charge: any = await this.omiseService.getCharge(chargeData.id);

    // ── Step 2: Verify status ──
    if (charge.status !== 'successful') {
      this.logger.warn(`[Webhook] Charge ${charge.id} not successful: ${charge.status}`);

      // อัปเดต booking เป็น FAILED ถ้า charge failed
      if (charge.status === 'failed' || charge.status === 'expired') {
        await this.prisma.payment.create({
          data: {
            bookingId,
            providerChargeId: charge.id,
            amount: new Decimal(charge.amount / 100),
            currency: charge.currency,
            status: 'FAILED',
            method: charge.source?.type === 'promptpay' ? 'PROMPTPAY' : 'CARD',
            rawResponse: charge,
          },
        }).catch(() => {}); // ignore duplicate
      }

      return { status: 'charge_not_successful' };
    }

    // ── Step 3: Verify amount + currency ──
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      select: { netPrice: true, currency: true, status: true, paymentStatus: true },
    });

    if (!booking) {
      this.logger.error(`[Webhook] Booking ${bookingId} not found`);
      return { status: 'booking_not_found' };
    }

    const expectedSatang = booking.netPrice.mul(100).round().toNumber();
    if (charge.amount !== expectedSatang) {
      this.logger.error(`[Webhook] Amount mismatch! Expected ${expectedSatang} got ${charge.amount}`);
      return { status: 'amount_mismatch' };
    }

    if (charge.currency !== booking.currency.toLowerCase()) {
      this.logger.error(`[Webhook] Currency mismatch! Expected ${booking.currency} got ${charge.currency}`);
      return { status: 'currency_mismatch' };
    }

    // ── Step 4: Atomic update — Payment + Booking in $transaction ──
    try {
      await this.prisma.$transaction(
        async (tx: Prisma.TransactionClient) => {
          // Create Payment record (providerChargeId UNIQUE — กัน duplicate)
          await tx.payment.create({
            data: {
              bookingId,
              providerChargeId: charge.id,
              amount: new Decimal(charge.amount / 100),
              currency: charge.currency.toUpperCase(),
              status: 'SUCCESS',
              method: charge.source?.type === 'promptpay' ? 'PROMPTPAY' : 'CARD',
              rawResponse: charge,
            },
          });

          // Update Booking status
          await tx.booking.updateMany({
            where: {
              id: bookingId,
              status: BookingStatus.PENDING,
            },
            data: {
              status: BookingStatus.CONFIRMED,
              paymentStatus: PaymentStatus.PAID,
              confirmedAt: new Date(),
              paymentVerifiedAt: new Date(),
            },
          });

          // Status history
          await tx.bookingStatusHistory.create({
            data: {
              bookingId,
              status: BookingStatus.CONFIRMED,
              changedBy: null,
              note: `Omise Webhook verified: charge ${charge.id} (${charge.source?.type || 'card'})`,
            },
          });
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
        },
      );

      this.logger.log(`[Webhook] ✅ Booking ${bookingId} PAID via charge ${charge.id}`);
      return { status: 'ok' };
    } catch (err: any) {
      // Unique constraint on providerChargeId → duplicate webhook
      if (err?.code === 'P2002') {
        this.logger.warn(`[Webhook] Duplicate webhook for charge ${charge.id}, skipping`);
        return { status: 'duplicate_ignored' };
      }
      throw err;
    }
  }

  /**
   * DEV ONLY: Simulate successful payment for a booking
   * This mimics a successful webhook callback without requiring a real bank transaction.
   */
  @Post('simulate-success/:bookingId')
  async simulateSuccess(@Param('bookingId') bookingId: string) {
    if (process.env.NODE_ENV === 'production') {
      throw new BadRequestException('Simulation not allowed in production');
    }

    this.logger.log(`[Dev] Simulating success for booking: ${bookingId}`);

    return await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. Create a dummy payment record
      await tx.payment.create({
        data: {
          bookingId,
          providerChargeId: `sim_${Date.now()}`,
          amount: new Decimal(0), // Amount is irrelevant for simulation
          currency: 'THB',
          status: 'SUCCESS',
          method: 'PROMPTPAY',
          rawResponse: { simulated: true },
        },
      });

      // 2. Update booking
      await tx.booking.update({
        where: { id: bookingId },
        data: {
          status: BookingStatus.CONFIRMED,
          paymentStatus: PaymentStatus.PAID,
          confirmedAt: new Date(),
          paymentVerifiedAt: new Date(),
        },
      });

      return { success: true, message: 'Simulated payment success' };
    });
  }
}
