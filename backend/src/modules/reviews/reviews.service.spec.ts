import { Test, TestingModule } from '@nestjs/testing';
import { ReviewsService } from './reviews.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ConflictException } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';

describe('ReviewsService', () => {
    let service: ReviewsService;
    let prisma: PrismaService;

    const mockPrismaService = {
        review: {
            findFirst: jest.fn(),
            create: jest.fn(),
            count: jest.fn(),
            findMany: jest.fn(),
            aggregate: jest.fn(),
            groupBy: jest.fn(),
        },
        booking: {
            findFirst: jest.fn(),
        },
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ReviewsService,
                { provide: PrismaService, useValue: mockPrismaService },
            ],
        }).compile();

        service = module.get<ReviewsService>(ReviewsService);
        prisma = module.get<PrismaService>(PrismaService);
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('createReview', () => {
        const dto: CreateReviewDto = { rating: 5, message: 'Excellent tour' };
        const userId = 'user1';
        const tourId = 'tour1';

        it('should create a review successfully if valid booking exists', async () => {
            mockPrismaService.review.findFirst.mockResolvedValue(null);
            mockPrismaService.booking.findFirst.mockResolvedValue({ id: 'booking1' });

            const mockCreatedReview = { id: 'rev1', ...dto, userId, tourId };
            mockPrismaService.review.create.mockResolvedValue(mockCreatedReview);

            const result = await service.createReview(userId, tourId, dto);

            expect(prisma.review.findFirst).toHaveBeenCalledWith({ where: { userId, tourId } });
            expect(prisma.booking.findFirst).toHaveBeenCalledWith({
                where: {
                    userId,
                    schedule: { tourId },
                    status: { in: ['CONFIRMED', 'COMPLETED'] },
                }
            });
            expect(prisma.review.create).toHaveBeenCalledWith({
                data: {
                    userId,
                    tourId,
                    rating: dto.rating,
                    message: dto.message,
                }
            });
            expect(result).toEqual(mockCreatedReview);
        });

        it('should throw ConflictException if review already exists', async () => {
            mockPrismaService.review.findFirst.mockResolvedValue({ id: 'rev1' });

            await expect(service.createReview(userId, tourId, dto)).rejects.toThrow(ConflictException);
        });

        it('should throw ConflictException if no valid booking exists', async () => {
            mockPrismaService.review.findFirst.mockResolvedValue(null);
            mockPrismaService.booking.findFirst.mockResolvedValue(null);

            await expect(service.createReview(userId, tourId, dto)).rejects.toThrow(ConflictException);
        });
    });

    describe('getTourReviews', () => {
        it('should return review statistics and data', async () => {
            const tourId = 'tour1';

            mockPrismaService.review.count.mockResolvedValue(2);
            mockPrismaService.review.findMany.mockResolvedValue([{ rating: 4 }, { rating: 5 }]);
            mockPrismaService.review.aggregate.mockResolvedValue({
                _avg: { rating: 4.5 },
                _count: { rating: 2 }
            });
            mockPrismaService.review.groupBy.mockResolvedValue([
                { rating: 4, _count: { rating: 1 } },
                { rating: 5, _count: { rating: 1 } }
            ]);

            const result = await service.getTourReviews(tourId, 1, 10);

            expect(result.averageRating).toBe(4.5);
            expect(result.totalReviews).toBe(2);
            expect(result.starDistribution[4]).toBe(1);
            expect(result.starDistribution[5]).toBe(1);
            expect(result.reviews.length).toBe(2);
            expect(result.meta.total).toBe(2);
        });
    });
});
