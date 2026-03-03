import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class WishlistService {
    constructor(private readonly prisma: PrismaService) { }

    async getUserWishlist(userId: string) {
        const wishlists = await this.prisma.wishlist.findMany({
            where: { userId },
            include: {
                tour: {
                    select: {
                        id: true,
                        name: true,
                        images: true,
                        price: true,
                        location: true,
                        duration: true,
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        return wishlists.map((w: any) => ({
            ...w.tour,
            wishlistId: w.id,
            addedAt: w.createdAt
        }));
    }

    async addWishlist(userId: string, tourId: string) {
        try {
            if (!tourId) {
                throw new BadRequestException('Tour ID is required');
            }

            // Verify tour exists
            const tourExists = await this.prisma.tour.findUnique({
                where: { id: tourId }
            });

            if (!tourExists) {
                throw new NotFoundException('Tour not found');
            }

            // Checking duplicate guard
            const existing = await this.prisma.wishlist.findUnique({
                where: {
                    userId_tourId: {
                        userId,
                        tourId
                    }
                }
            });

            if (existing) {
                throw new ConflictException('Tour is already in your wishlist');
            }

            return await this.prisma.wishlist.create({
                data: {
                    userId,
                    tourId
                },
                include: {
                    tour: {
                        select: { name: true }
                    }
                }
            });
        } catch (error: any) {
            console.error("ADD WISHLIST ERROR:", error);
            // Re-throw known HttpExceptions, otherwise throw BadRequest with error message
            if (error.response) throw error;
            throw new BadRequestException(`Debug Error: ${error.message} \n ${error.stack}`);
        }
    }

    async removeWishlist(userId: string, tourId: string) {
        if (!tourId) {
            throw new BadRequestException('Tour ID is required');
        }

        // Using first to verify it's their own wishlist item
        const existing = await this.prisma.wishlist.findUnique({
            where: {
                userId_tourId: {
                    userId,
                    tourId
                }
            }
        });

        if (!existing) {
            throw new NotFoundException('Tour is not in your wishlist');
        }

        await this.prisma.wishlist.delete({
            where: {
                userId_tourId: {
                    userId,
                    tourId
                }
            }
        });

        return { success: true, message: 'Removed from wishlist' };
    }
}
