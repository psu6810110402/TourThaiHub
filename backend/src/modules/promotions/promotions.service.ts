// เพิ่มโค้ดส่วนลดมาล่ะ(26/02/2569)
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePromotionDto } from './dto/create-promotion.dto';

@Injectable()
export class PromotionsService {
  constructor(private prisma: PrismaService) { }

  async findAll() {
    return this.prisma.promotion.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { events: true, bookings: true } },
      },
    });
  }

  async findActive() {
    const now = new Date();
    return this.prisma.promotion.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: CreatePromotionDto) {
    // Check for duplicate code
    const existing = await this.prisma.promotion.findUnique({
      where: { code: data.code.toUpperCase() },
    });
    if (existing) {
      throw new ConflictException(`Promo code "${data.code}" already exists.`);
    }

    return this.prisma.promotion.create({
      data: {
        code: data.code.toUpperCase(),
        discountType: data.discountType,
        discountValue: data.discountValue,
        maxDiscount: data.maxDiscount ?? null,
        minSpend: data.minSpend,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        maxUses: data.maxUses ?? null,
        isActive: data.isActive ?? true,
      },
    });
  }

  async validatePromotion(code: string, totalAmount: number) {
    const promo = await this.prisma.promotion.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!promo || !promo.isActive || promo.deletedAt) {
      throw new NotFoundException('Promotion not found or inactive');
    }

    const now = new Date();
    if (now < promo.startDate || now > promo.endDate) {
      throw new ConflictException('Promotion is expired or not started yet');
    }

    if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
      throw new ConflictException('Promotion usage limit reached');
    }

    if (totalAmount < Number(promo.minSpend)) {
      throw new ConflictException(`Minimum spend of ${promo.minSpend} required`);
    }

    return {
      id: promo.id,
      code: promo.code,
      discountType: promo.discountType,
      discountValue: Number(promo.discountValue),
      maxDiscount: promo.maxDiscount ? Number(promo.maxDiscount) : null,
      minSpend: Number(promo.minSpend),
    };
  }

  async toggleActive(id: string) {
    const promo = await this.prisma.promotion.findUnique({ where: { id } });
    if (!promo) throw new NotFoundException('Promotion not found');

    return this.prisma.promotion.update({
      where: { id },
      data: { isActive: !promo.isActive },
    });
  }

  async softDelete(id: string) {
    const promo = await this.prisma.promotion.findUnique({ where: { id } });
    if (!promo) throw new NotFoundException('Promotion not found');

    return this.prisma.promotion.update({
      where: { id },
      data: { isActive: false, deletedAt: new Date() },
    });
  }
}
