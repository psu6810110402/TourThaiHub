import { Test, TestingModule } from '@nestjs/testing';
import { AdminService } from './admin.service';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../shared/redis/redis.service';
import { Decimal } from '@prisma/client/runtime/library';
import { BookingStatus, PaymentStatus } from '@prisma/client';

describe('AdminService', () => {
  let service: AdminService;
  let prisma: PrismaService;

  const mockPrisma = {
    bookingAttendee: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  };

  const mockRedis = {};

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: RedisService, useValue: mockRedis },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
    prisma = module.get<PrismaService>(PrismaService);

    // Set default mock implementations
    mockPrisma.bookingAttendee.findMany.mockResolvedValue([]);
    mockPrisma.bookingAttendee.count.mockResolvedValue(0);

    // Clear mock calls to avoid interference between tests
    mockPrisma.bookingAttendee.findMany.mockClear();
    mockPrisma.bookingAttendee.count.mockClear();
  });

  describe('getScheduleAttendees', () => {
    const scheduleId = 'test-schedule-id';

    it('should return flattened attendees with Decimal fields as strings', async () => {
      const mockAttendees = [
        {
          id: 'att-1',
          firstName: 'John',
          lastName: 'Doe',
          booking: {
            id: 'book-1',
            bookingCode: 'TTH001',
            netPrice: new Decimal('1500.50'),
            status: BookingStatus.PENDING,
          },
          allergy: { name: 'Peanuts' },
        },
      ];

      mockPrisma.bookingAttendee.findMany.mockResolvedValue(mockAttendees);
      mockPrisma.bookingAttendee.count.mockResolvedValue(1);

      const result = await service.getScheduleAttendees(scheduleId, 1, 10);

      expect(result.data[0]).toMatchObject({
        firstName: 'John',
        bookingCode: 'TTH001',
      });
      // CRITICAL: Verify Decimal is serialized as string
      expect(typeof result.data[0].netPrice).toBe('string');
      expect(result.data[0].netPrice).toBe('1500.5');
    });

    it('should handle Decimal(0) and high precision values correctly', async () => {
      const mockAttendees = [
        {
          id: 'att-free',
          booking: { netPrice: new Decimal('0.00'), status: BookingStatus.PENDING },
        },
        {
          id: 'att-expensive',
          booking: { netPrice: new Decimal('999999.99'), status: BookingStatus.PENDING },
        },
      ];

      mockPrisma.bookingAttendee.findMany.mockResolvedValue(mockAttendees);
      mockPrisma.bookingAttendee.count.mockResolvedValue(2);

      const result = await service.getScheduleAttendees(scheduleId);

      expect(result.data[0].netPrice).toBe('0');
      expect(result.data[1].netPrice).toBe('999999.99');
    });

    it('should correctly filter out CANCELLED bookings', async () => {
      const result = await service.getScheduleAttendees(scheduleId);
      
      expect(mockPrisma.bookingAttendee.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            booking: {
              scheduleId,
              status: { not: BookingStatus.CANCELLED },
            },
          },
        })
      );
    });

    it('should return empty array if schedule has no attendees', async () => {
      mockPrisma.bookingAttendee.findMany.mockResolvedValue([]);
      mockPrisma.bookingAttendee.count.mockResolvedValue(0);

      const result = await service.getScheduleAttendees(scheduleId);

      expect(result.data).toEqual([]);
      expect(result.meta.total).toBe(0);
    });
  });
});
