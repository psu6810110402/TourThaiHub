import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsService } from './notifications.service';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationType } from '@prisma/client';

describe('NotificationsService', () => {
  let service: NotificationsService;
  let prisma: PrismaService;

  const mockNotification = {
    id: '1',
    userId: 'user-1',
    type: NotificationType.INFO,
    title: 'Title',
    message: 'Message',
    isRead: false,
    linkUrl: null,
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        {
          provide: PrismaService,
          useValue: {
            notification: {
              create: jest.fn().mockResolvedValue(mockNotification),
              count: jest.fn(),
              findMany: jest.fn(),
              updateMany: jest.fn().mockResolvedValue({ count: 1 }),
            },
          },
        },
      ],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createNotification', () => {
    it('should create a new notification', async () => {
      const result = await service.createNotification('user-1', 'Title', 'Message', 'INFO', '/link');
      expect(prisma.notification.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          title: 'Title',
          message: 'Message',
          type: 'INFO',
          linkUrl: '/link',
        },
      });
      expect(result).toEqual(mockNotification);
    });
  });

  describe('getMyNotifications', () => {
    it('should return paginated notifications', async () => {
      jest.spyOn(prisma.notification, 'count')
        .mockResolvedValueOnce(5) // total
        .mockResolvedValueOnce(2); // unreadCount
      jest.spyOn(prisma.notification, 'findMany').mockResolvedValue([mockNotification as any]);

      const result = await service.getMyNotifications('user-1', { page: 1, limit: 10 });

      expect(prisma.notification.count).toHaveBeenCalledTimes(2);
      expect(prisma.notification.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        skip: 0,
        take: 10,
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toEqual({
        data: [mockNotification],
        meta: {
          total: 5,
          page: 1,
          limit: 10,
          totalPages: 1,
          unreadCount: 2,
        },
      });
    });

    it('should filter by isRead', async () => {
      jest.spyOn(prisma.notification, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.notification, 'findMany').mockResolvedValue([]);

      await service.getMyNotifications('user-1', { page: 1, limit: 10, isRead: 'true' });

      expect(prisma.notification.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user-1', isRead: true }
        })
      );
    });
  });

  describe('markAsRead', () => {
    it('should mark a specific notification as read', async () => {
      const result = await service.markAsRead('1', 'user-1');
      expect(prisma.notification.updateMany).toHaveBeenCalledWith({
        where: { id: '1', userId: 'user-1', isRead: false },
        data: { isRead: true },
      });
      expect(result).toEqual({ count: 1 });
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all notifications as read for a user', async () => {
      const result = await service.markAllAsRead('user-1');
      expect(prisma.notification.updateMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', isRead: false },
        data: { isRead: true },
      });
      expect(result).toEqual({ count: 1 });
    });
  });
});
