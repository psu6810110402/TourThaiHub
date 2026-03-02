import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class WishlistsService {
    constructor(private prisma: PrismaService) { }

    async toggleWishlist(userId: string, tourId: string) {
        const existing = await this.prisma.wishlist.findUnique({
            where: {
                userId_tourId: {
                    userId,
                    tourId,
                },
            },
        });

        if (existing) {
            await this.prisma.wishlist.delete({
                where: { id: existing.id },
            });
            return { status: 'removed' };
        }

        const tour = await this.prisma.tour.findUnique({ where: { id: tourId } });
        if (!tour) throw new NotFoundException('Tour not found');

        await this.prisma.wishlist.create({
            data: {
                userId,
                tourId,
            },
        });
        return { status: 'added' };
    }

    async getMyWishlist(userId: string) {
        return this.prisma.wishlist.findMany({
            where: { userId },
            include: {
                tour: {
                    select: {
                        id: true,
                        name: true,
                        price: true,
                        images: true,
                        location: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
}
