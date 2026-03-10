import { Controller, Get, Post, Delete, Body, Param, UseGuards, Req, Query } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { RequestUser } from '../auth/jwt.strategy';
import { Request } from 'express';

interface AuthenticatedRequest extends Request {
    user: RequestUser;
}

@Controller('reviews')
export class ReviewsController {
    constructor(private readonly reviewsService: ReviewsService) { }

    @Get('tour/:tourId')
    getTourReviews(
        @Param('tourId') tourId: string,
        @Query('page') page: string = '1',
        @Query('limit') limit: string = '10'
    ) {
        return this.reviewsService.getTourReviews(tourId, parseInt(page, 10), parseInt(limit, 10));
    }

    @Post('tour/:tourId')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.CUSTOMER, Role.ADMIN)
    createReview(
        @Param('tourId') tourId: string,
        @Body() dto: CreateReviewDto,
        @Req() req: AuthenticatedRequest
    ) {
        return this.reviewsService.createReview(req.user.userId, tourId, dto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.CUSTOMER, Role.ADMIN)
    deleteReview(
        @Param('id') id: string,
        @Req() req: AuthenticatedRequest
    ) {
        return this.reviewsService.deleteReview(id, req.user.userId, req.user.role === Role.ADMIN);
    }
}
