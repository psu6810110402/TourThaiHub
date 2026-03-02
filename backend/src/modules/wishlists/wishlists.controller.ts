import { Controller, Get, Post, Param, UseGuards, Req } from '@nestjs/common';
import { WishlistsService } from './wishlists.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { RequestUser } from '../auth/jwt.strategy';
import { Request } from 'express';

interface AuthenticatedRequest extends Request {
    user: RequestUser;
}

@Controller('wishlists')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.CUSTOMER, Role.ADMIN)
export class WishlistsController {
    constructor(private readonly wishlistsService: WishlistsService) { }

    @Get('my-wishlists')
    getMyWishlist(@Req() req: AuthenticatedRequest) {
        return this.wishlistsService.getMyWishlist(req.user.userId);
    }

    @Post('tour/:tourId/toggle')
    toggleWishlist(
        @Param('tourId') tourId: string,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.wishlistsService.toggleWishlist(req.user.userId, tourId);
    }
}
