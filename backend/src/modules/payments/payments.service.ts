import { Injectable, Logger, ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { OmiseService } from './omise.service';
import { RedisService } from '../../shared/redis/redis.service';
import { PrismaService } from '../../prisma/prisma.service';
import { Decimal } from '@prisma/client/runtime/library';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly IDEMPOTENCY_TTL = 60 * 60 * 24; // 24 hours

  constructor(
    private readonly omiseService: OmiseService,
    private readonly redisService: RedisService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * สร้าง Charge พร้อมระบบ Idempotency
   * @param idempotencyKey Key จาก Client (X-Idempotency-Key)
   */
  async createCharge(
    idempotencyKey: string,
    data: {
      amount: number;
      sourceOrToken: string;
      isToken: boolean;
      bookingId: string;
      currency?: string;
    }
  ) {
    const redisKey = `idempotency:payment:${idempotencyKey}`;

    // 1. Check Idempotency Key in Redis
    const cachedResponse = await this.redisService.get(redisKey);
    if (cachedResponse) {
      this.logger.log(`[Idempotency] Returning cached response for key: ${idempotencyKey}`);
      return JSON.parse(cachedResponse);
    }

    // 2. Initial Validation
    const booking = await this.prisma.booking.findUnique({
      where: { id: data.bookingId },
      select: { status: true, netPrice: true },
    });

    if (!booking) {
      throw new NotFoundException('ไม่พบข้อมูลการจอง');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw new ConflictException('การจองนี้ไม่ได้อยู่ในสถานะที่สามารถชำระเงินได้');
    }

    // 3. Process Charge via Omise
    try {
      const charge = await this.omiseService.createCharge(
        new Decimal(data.amount),
        data.sourceOrToken,
        data.isToken,
        data.bookingId,
        data.currency || 'THB'
      );

      console.log(`[Payments] Omise Charge Created: ${charge.id}`);
      console.dir(charge, { depth: null });

      // 4. Cache Result (Successful charge or pending 3DS/PromptPay)
      const outResponse = {
        id: charge.id,
        status: charge.status,
        authorize_uri: charge.authorize_uri,
        download_uri: charge.source?.scannable_code?.image?.download_uri,
      };

      await this.redisService.set(
        redisKey,
        JSON.stringify(outResponse),
        'EX',
        this.IDEMPOTENCY_TTL
      );

      return outResponse;
    } catch (err: any) {
      this.logger.error(`[Payments] Charge failed for booking ${data.bookingId}`, err);
      
      // Map Omise errors to Thai messages
      const errorMessage = this.mapOmiseError(err.code || err.failure_code);
      throw new BadRequestException(errorMessage);
    }
  }

  /**
   * แปลง Error Code จาก Omise เป็นภาษาไทย
   */
  private mapOmiseError(code: string): string {
    const errorMap: Record<string, string> = {
      'invalid_card': 'ข้อมูลบัตรไม่ถูกต้อง',
      'insufficient_balance': 'ยอดเงินในบัตรไม่เพียงพอ',
      'insufficient_fund': 'ยอดเงินในบัตรไม่เพียงพอ',
      'stolen_or_lost_card': 'บัตรถูกระงับเนื่องจากแจ้งหาย',
      'expired_card': 'บัตรหมดอายุ',
      'failed_processing': 'ระบบขัดข้อง กรุณาลองใหม่อีกครั้ง',
      'payment_cancelled': 'การชำระเงินถูกยกเลิก',
      'invalid_security_code': 'รหัส CVC/CVV ไม่ถูกต้อง',
      'card_not_authorized': 'บัตรนี้ไม่ได้รับอนุญาตให้ชำระเงินออนไลน์',
    };

    return errorMap[code] || 'การชำระเงินล้มเหลว กรุณาตรวจสอบข้อมูลและลองใหม่อีกครั้ง';
  }

  /**
   * Proactively sync payment status with Omise (used in Dev or for reliability)
   */
  async syncPaymentStatus(chargeId: string) {
    this.logger.log(`[Payments] Proactively syncing status for charge: ${chargeId}`);
    
    // 1. Get charge from Omise
    const charge: any = await this.omiseService.getCharge(chargeId);
    const bookingId = charge.metadata?.bookingId;

    if (!bookingId) {
      throw new BadRequestException('Charge does not have bookingId in metadata');
    }

    // 2. If already successful, perform the update (logic same as webhook)
    if (charge.status === 'successful') {
       // Check if payment already recorded
       const existingPayment = await this.prisma.payment.findUnique({
         where: { providerChargeId: charge.id }
       });

       if (existingPayment) {
         return { status: 'already_paid', bookingId };
       }

       // Atomic update (copy of webhook logic)
       await this.prisma.$transaction(async (tx) => {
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

          await tx.booking.updateMany({
            where: { id: bookingId, status: 'PENDING' },
            data: {
              status: 'CONFIRMED',
              paymentStatus: 'PAID',
              confirmedAt: new Date(),
              paymentVerifiedAt: new Date(),
            },
          });

          await tx.bookingStatusHistory.create({
            data: {
              bookingId,
              status: 'CONFIRMED',
              note: `Manual Sync: charge ${charge.id} (${charge.source?.type || 'card'})`,
            },
          });
       });

       return { status: 'synced', bookingId };
    }

    return { status: charge.status, bookingId };
  }
}
