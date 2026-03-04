import { Controller, Get, Post, Param, Query, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Request } from 'express';
import { GetNotificationsDto } from './dto/get-notifications.dto';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiParam } from '@nestjs/swagger';
import { RequestUser } from '../auth/jwt.strategy';

interface AuthenticatedRequest extends Request {
    user: RequestUser;
}

@ApiTags('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
    constructor(private readonly notificationsService: NotificationsService) { }

    @Get()
    @ApiOperation({ summary: 'Get current user notifications' })
    @ApiResponse({ status: 200, description: 'Return paginated list of notifications.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    async getMyNotifications(
        @Req() req: AuthenticatedRequest,
        @Query() dto: GetNotificationsDto,
    ) {
        return this.notificationsService.getMyNotifications(req.user.userId, dto);
    }

    @Post(':id/read')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Mark a notification as read' })
    @ApiParam({ name: 'id', description: 'Notification ID' })
    @ApiResponse({ status: 200, description: 'Notification marked as read.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    async markAsRead(
        @Param('id') id: string,
        @Req() req: AuthenticatedRequest,
    ) {
        await this.notificationsService.markAsRead(id, req.user.userId);
        return { message: 'Notification marked as read' };
    }

    @Post('read-all')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Mark all notifications as read' })
    @ApiResponse({ status: 200, description: 'All notifications marked as read.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    async markAllAsRead(@Req() req: AuthenticatedRequest) {
        await this.notificationsService.markAllAsRead(req.user.userId);
        return { message: 'All notifications marked as read' };
    }
}
