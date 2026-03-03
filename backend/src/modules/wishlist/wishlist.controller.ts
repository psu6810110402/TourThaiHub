import { Controller, Get, Post, Delete, Param, UseGuards, Request } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Wishlist')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('wishlist')
export class WishlistController {
    constructor(private readonly wishlistService: WishlistService) { }

    @Get()
    @ApiOperation({ summary: 'Get current user wishlist' })
    getUserWishlist(@Request() req: any) {
        return this.wishlistService.getUserWishlist(req.user.userId || req.user.id);
    }

    @Post(':tourId')
    @ApiOperation({ summary: 'Add a tour to wishlist' })
    addWishlist(@Request() req: any, @Param('tourId') tourId: string) {
        return this.wishlistService.addWishlist(req.user.userId || req.user.id, tourId);
    }

    @Delete(':tourId')
    @ApiOperation({ summary: 'Remove a tour from wishlist' })
    removeWishlist(@Request() req: any, @Param('tourId') tourId: string) {
        return this.wishlistService.removeWishlist(req.user.userId || req.user.id, tourId);
    }
}
