import { Controller, Get, Post, Delete, Param, UseGuards, Request } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthenticatedRequest } from '../../shared/types/request.types';

@ApiTags('Wishlist')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('wishlist')
export class WishlistController {
    constructor(private readonly wishlistService: WishlistService) { }

    @Get()
    @ApiOperation({ summary: 'Get current user wishlist' })
    getUserWishlist(@Request() req: AuthenticatedRequest) {
        return this.wishlistService.getUserWishlist(req.user.userId);
    }

    @Post(':tourId')
    @ApiOperation({ summary: 'Add a tour to wishlist' })
    addWishlist(@Request() req: AuthenticatedRequest, @Param('tourId') tourId: string) {
        return this.wishlistService.addWishlist(req.user.userId, tourId);
    }

    @Delete(':tourId')
    @ApiOperation({ summary: 'Remove a tour from wishlist' })
    removeWishlist(@Request() req: AuthenticatedRequest, @Param('tourId') tourId: string) {
        return this.wishlistService.removeWishlist(req.user.userId, tourId);
    }
}
