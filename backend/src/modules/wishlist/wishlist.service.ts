import { Injectable, ConflictException, NotFoundException, BadRequestException, HttpException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

interface WishlistTourItem {
    id: string;
    name: string;
    images: Prisma.JsonValue;
    price: Prisma.Decimal;
    location: string;
    duration: string;
}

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

        return wishlists.map((w) => ({
            ...(w.tour as unknown as WishlistTourItem),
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
        } catch (error: unknown) {
            console.error("ADD WISHLIST ERROR:", error);
            // Re-throw known HttpExceptions, otherwise throw BadRequest with error message
            if (error instanceof HttpException) throw error;
            const message = error instanceof Error ? error.message : 'Unknown error';
            const stack = error instanceof Error ? error.stack : '';
            throw new BadRequestException(`Debug Error: ${message} \n ${stack}`);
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
