import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePromotionDto } from './dto/create-promotion.dto';

@Injectable()
export class PromotionsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.promotion.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { events: true, bookings: true } },
      },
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
