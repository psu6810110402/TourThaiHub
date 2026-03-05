import { Test, TestingModule } from '@nestjs/testing';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { CreateReviewDto } from './dto/create-review.dto';
import { Request } from 'express';

describe('ReviewsController', () => {
    let controller: ReviewsController;
    let service: ReviewsService;

    const mockReviewsService = {
        getTourReviews: jest.fn(),
        createReview: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [ReviewsController],
            providers: [
                {
                    provide: ReviewsService,
                    useValue: mockReviewsService,
                },
            ],
        })
            .overrideGuard(JwtAuthGuard)
            .useValue({ canActivate: () => true })
            .overrideGuard(RolesGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get<ReviewsController>(ReviewsController);
        service = module.get<ReviewsService>(ReviewsService);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('getTourReviews', () => {
        it('should get reviews for a tour successfully', async () => {
            const tourId = 'tour1';
            const page = '1';
            const limit = '10';
            const mockResult = {
                averageRating: 4.5,
                totalReviews: 2,
                starDistribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1 },
                reviews: [],
                meta: { total: 2, page: 1, limit: 10, totalPages: 1 }
            };

            mockReviewsService.getTourReviews.mockResolvedValue(mockResult);

            const result = await controller.getTourReviews(tourId, page, limit);

            expect(service.getTourReviews).toHaveBeenCalledWith(tourId, 1, 10);
            expect(result).toEqual(mockResult);
        });
    });

    describe('createReview', () => {
        it('should create a review successfully', async () => {
            const tourId = 'tour1';
            const dto: CreateReviewDto = { rating: 5, message: 'Great tour' };
            const req = { user: { userId: 'user1' } } as unknown as any;
            const mockReview = { id: 'rev1', ...dto, userId: 'user1', tourId };

            mockReviewsService.createReview.mockResolvedValue(mockReview);

            const result = await controller.createReview(tourId, dto, req);

            expect(service.createReview).toHaveBeenCalledWith('user1', tourId, dto);
            expect(result).toEqual(mockReview);
        });
    });
});
