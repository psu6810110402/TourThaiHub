import { Body, Controller, Post, Param, Get, Headers, BadRequestException, Logger } from '@nestjs/common';
import { OmiseService } from './omise.service';
import { Decimal } from '@prisma/client/runtime/library';
import { PrismaService } from '../../prisma/prisma.service';
import { BookingStatus, PaymentStatus, Prisma } from '@prisma/client';

@Controller('payments')
export class PaymentsController {
  private readonly logger = new Logger(PaymentsController.name);

  constructor(
    private readonly omiseService: OmiseService,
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
    @Body() body: { amount: number; sourceOrToken: string; isToken: boolean; bookingId: string }
  ) {
    if (!body.amount || !body.sourceOrToken || !body.bookingId) {
      throw new BadRequestException('Missing required charge parameters');
    }
    const chargeInfo = await this.omiseService.createCharge(
      new Decimal(body.amount),
      body.sourceOrToken,
      body.isToken,
      body.bookingId
    );
    return chargeInfo;
  }

  @Get('charge/:chargeId')
  async getChargeStatus(@Param('chargeId') chargeId: string) {
    const chargeInfo = await this.omiseService.getCharge(chargeId);
    return chargeInfo;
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
}
