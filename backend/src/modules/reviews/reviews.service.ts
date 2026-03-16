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
        if (existing) {
            throw new ConflictException('Already_Reviewed');
        }

        // 2. Check if user actually has a COMPLETED booking or a CONFIRMED one with a past start date
        const now = new Date();
        const validBooking = await this.prisma.booking.findFirst({
            where: {
                userId,
                schedule: { 
                    tourId,
                    // Timezone-aware check: trip must have started or be finished
                    // startDate <= now
                    startDate: { lte: now }
                },
                status: { in: ['CONFIRMED', 'COMPLETED'] },
            }
        });

        if (!validBooking) {
            // Check if they have ANY booking for this tour to give a better message
            const anyBooking = await this.prisma.booking.findFirst({
                where: { userId, schedule: { tourId } },
                include: { schedule: true }
            });

            if (!anyBooking) {
                throw new ConflictException('No_Booking_Found');
            }
            if (!['CONFIRMED', 'COMPLETED'].includes(anyBooking.status)) {
                throw new ConflictException(`Booking_Status_Invalid:${anyBooking.status}`);
            }
            if (anyBooking.schedule.startDate && anyBooking.schedule.startDate > now) {
                throw new ConflictException(`Trip_Not_Started:${anyBooking.schedule.startDate.toISOString()}`);
            }

            throw new ConflictException('Review_Eligibility_Failed');
        }

        // 3. Create
        return this.prisma.review.create({
            data: {
                userId,
                tourId,
                rating: Math.min(5, Math.max(1, dto.rating)), // Double check cap at create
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

        const rawAvg = aggr._avg.rating || 0;
        return {
            averageRating: Math.min(5, Math.round(rawAvg * 10) / 10),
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
