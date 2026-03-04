import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

describe('NotificationsController', () => {
  let controller: NotificationsController;
  let service: NotificationsService;

  const mockNotificationsService = {
    getMyNotifications: jest.fn(),
    markAsRead: jest.fn(),
    markAllAsRead: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotificationsController],
      providers: [
        {
          provide: NotificationsService,
          useValue: mockNotificationsService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<NotificationsController>(NotificationsController);
    service = module.get<NotificationsService>(NotificationsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getMyNotifications', () => {
    it('should get my notifications', async () => {
      const req = { user: { userId: 'user-1' } } as any;
      const dto = { page: 1, limit: 10 };
      const expectedResult = { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0, unreadCount: 0 } };

      mockNotificationsService.getMyNotifications.mockResolvedValueOnce(expectedResult);

      const result = await controller.getMyNotifications(req, dto);

      expect(service.getMyNotifications).toHaveBeenCalledWith('user-1', dto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('markAsRead', () => {
    it('should mark an individual notification as read', async () => {
      const req = { user: { userId: 'user-1' } } as any;

      const result = await controller.markAsRead('notif-1', req);

      expect(service.markAsRead).toHaveBeenCalledWith('notif-1', 'user-1');
      expect(result).toEqual({ message: 'Notification marked as read' });
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all notifications as read', async () => {
      const req = { user: { userId: 'user-1' } } as any;

      const result = await controller.markAllAsRead(req);

      expect(service.markAllAsRead).toHaveBeenCalledWith('user-1');
      expect(result).toEqual({ message: 'All notifications marked as read' });
    });
  });
});
