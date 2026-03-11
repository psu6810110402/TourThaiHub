import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
    constructor(private prisma: PrismaService) { }

    async createReview(userId: string, tourId: string, dto: CreateReviewDto) {
        // 1. Check if user already reviewed this tour
        const existing = await this.prisma.review.findFirst({
            where: { userId, tourId }
        });
        if (existing) throw new ConflictException('You have already reviewed this tour.');

        // 2. Check if user actually has a CONFIRMED or COMPLETED booking for this tour
        const validBooking = await this.prisma.booking.findFirst({
            where: {
                userId,
                schedule: { tourId },
                status: { in: ['CONFIRMED', 'COMPLETED'] }, // Adjust as needed
            }
        });

        if (!validBooking) {
            throw new ConflictException('You can only review tours you have booked and confirmed.');
        }

        // 3. Create
        return this.prisma.review.create({
            data: {
                userId,
                tourId,
                rating: dto.rating,
                message: dto.message,
            }
        });
    }

    async getTourReviews(tourId: string, page = 1, limit = 10) {
        const skip = (page - 1) * limit;

        const [total, reviews, aggr] = await Promise.all([
            this.prisma.review.count({ where: { tourId } }),
            this.prisma.review.findMany({
                where: { tourId },
                include: {
                    user: { select: { firstName: true, lastName: true, email: true } }
                },
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' }
            }),
            this.prisma.review.aggregate({
                where: { tourId },
                _avg: { rating: true },
                _count: { rating: true }
            })
        ]);

        // Star Distribution
        const starDistRaw = await this.prisma.review.groupBy({
            by: ['rating'],
            where: { tourId },
            _count: { rating: true }
        });

        const starDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        starDistRaw.forEach((r) => {
            const rating = r.rating as keyof typeof starDistribution;
            starDistribution[rating] = r._count.rating;
        });

        return {
            averageRating: aggr._avg.rating || 0,
            totalReviews: aggr._count.rating,
            starDistribution,
            reviews,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        };
    }

    async deleteReview(id: string, userId: string, isAdmin: boolean) {
        const review = await this.prisma.review.findUnique({
            where: { id }
        });

        if (!review) throw new NotFoundException('Review not found.');

        // Only owner or admin can delete
        if (review.userId !== userId && !isAdmin) {
            throw new ConflictException('You do not have permission to delete this review.');
        }

        return this.prisma.review.delete({
            where: { id }
        });
    }
}
