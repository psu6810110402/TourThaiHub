/**
 * Money Utility — ห้ามใช้ JS Number คำนวณเงิน
 *
 * ใช้ Prisma.Decimal (based on decimal.js) ตลอดสายการคำนวณ
 * แปลงเป็น number/string เฉพาะตอนส่งออก
 */
import { Decimal } from '@prisma/client/runtime/library';

// ── Core Arithmetic ──

/** คำนวณ percentage discount อย่างปลอดภัย (ได้ 2 ทศนิยม) */
export const calcPercentDiscount = (price: Decimal, percent: Decimal): Decimal =>
  price.mul(percent).div(100).toDecimalPlaces(2);

/** ลบส่วนลด แล้วปัดเศษ 2 ตำแหน่ง (ไม่ต่ำกว่า 0) */
export const calcNetPrice = (total: Decimal, discount: Decimal): Decimal => {
  const net = total.sub(discount).toDecimalPlaces(2);
  return net.isNegative() ? new Decimal(0) : net;
};

// ── Output converters (ใช้ตอนส่งออกเท่านั้น) ──

/** แปลงเป็นสตางค์ (integer) สำหรับ Omise API */
export const toSatang = (price: Decimal): number =>
  price.mul(100).round().toNumber();

/** แปลงเป็น string สำหรับส่ง Frontend */
export const toDisplayString = (price: Decimal): string =>
  price.toDecimalPlaces(2).toString();

/** แปลงเป็น number สำหรับกรณีจำเป็น (เช่น comparison) */
export const toNumber = (price: Decimal): number =>
  price.toDecimalPlaces(2).toNumber();
