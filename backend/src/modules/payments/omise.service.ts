import { Injectable, Logger } from '@nestjs/common';
import Omise from 'omise';
import { Decimal } from '@prisma/client/runtime/library';
import { toSatang } from '../../shared/utils/money.util';

// Omise charge response types (minimal)
interface OmiseCharge {
  id: string;
  status: string;
  amount: number;
  currency: string;
  source?: { scannable_code?: { image?: { download_uri?: string } } };
  metadata?: Record<string, string>;
  [key: string]: unknown;
}

interface OmiseSource {
  id: string;
  type: string;
  amount: number;
  currency: string;
  scannable_code?: { image?: { download_uri?: string } };
  [key: string]: unknown;
}

@Injectable()
export class OmiseService {
  private readonly logger = new Logger(OmiseService.name);
  private omiseClient: ReturnType<typeof Omise>;

  constructor() {
    this.omiseClient = Omise({
      publicKey: process.env.OMISE_PUBLIC_KEY,
      secretKey: process.env.OMISE_SECRET_KEY,
    });
  }

  /**
   * สร้าง Source สำหรับ PromptPay (เพื่อให้ Frontend เอาไปสร้าง QR Code)
   * @param amount - Decimal amount in THB (e.g. 1500.00)
   */
  async createPromptPaySource(amount: Decimal, currency: string = 'THB'): Promise<OmiseSource> {
    return new Promise((resolve, reject) => {
      this.omiseClient.sources.create(
        {
          type: 'promptpay',
          amount: toSatang(amount), // Decimal → Satang (integer) อย่างปลอดภัย
          currency: currency,
        },
        (err: any, source: any) => {
          if (err) {
            this.logger.error('Error creating PromptPay source', err);
            return reject(err);
          }
          resolve(source);
        },
      );
    });
  }

  /**
   * สร้าง Charge ทั่วไป แบบแนบ Source หรือ Token
   * @param amount - Decimal amount in THB
   */
  async createCharge(
    amount: Decimal,
    sourceOrToken: string,
    isToken: boolean,
    bookingId: string,
    currency: string = 'THB'
  ): Promise<OmiseCharge> {
    const chargePayload: any = {
      amount: toSatang(amount), // Decimal → Satang (integer) อย่างปลอดภัย
      currency: currency,
      return_uri: `${process.env.CORS_ORIGIN || 'http://localhost:3010'}/bookings/${bookingId}/payment/complete`,
      metadata: { bookingId },
    };

    if (isToken) {
      chargePayload.card = sourceOrToken;
    } else {
      chargePayload.source = sourceOrToken;
    }

    return new Promise((resolve, reject) => {
      this.omiseClient.charges.create(chargePayload, (err: any, charge: any) => {
        if (err) {
          this.logger.error('Error creating charge', err);
          return reject(err);
        }
        resolve(charge);
      });
    });
  }

  /**
   * เช็คสถานะ Charge ปัจจุบัน (ใช้ได้ทั้งบัตรและ PromptPay)
   * ใช้สำหรับ Webhook verification — ยิงกลับหา Omise ยืนยัน
   */
  async getCharge(chargeId: string): Promise<OmiseCharge> {
    return new Promise((resolve, reject) => {
      this.omiseClient.charges.retrieve(chargeId, (err: any, charge: any) => {
        if (err) {
          return reject(err);
        }
        resolve(charge);
      });
    });
  }
}
