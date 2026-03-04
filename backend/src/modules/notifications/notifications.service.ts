import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { GetNotificationsDto } from './dto/get-notifications.dto';
import { NotificationType } from '@prisma/client';

@Injectable()
export class NotificationsService {
    constructor(private readonly prisma: PrismaService) { }

    async createNotification(userId: string, title: string, message: string, type: NotificationType = 'INFO', linkUrl?: string) {
        return this.prisma.notification.create({
            data: {
                userId,
                title,
                message,
                type,
                linkUrl,
            },
        });
    }

    async getMyNotifications(userId: string, dto: GetNotificationsDto) {
        const page = dto.page || 1;
        const limit = dto.limit || 20;
        const skip = (page - 1) * limit;

        const where: any = { userId };
        if (dto.isRead !== undefined) {
            where.isRead = dto.isRead === 'true';
        }

        const [total, data, unreadCount] = await Promise.all([
            this.prisma.notification.count({ where }),
            this.prisma.notification.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.notification.count({ where: { userId, isRead: false } }),
        ]);

        return {
            data,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                unreadCount,
            },
        };
    }

    async markAsRead(id: string, userId: string) {
        return this.prisma.notification.updateMany({
            where: {
                id,
                userId, // ensure ownership
                isRead: false,
            },
            data: {
                isRead: true,
            },
        });
    }

    async markAllAsRead(userId: string) {
        return this.prisma.notification.updateMany({
            where: {
                userId,
                isRead: false,
            },
            data: {
                isRead: true,
            },
        });
    }
}
