import { Test, TestingModule } from '@nestjs/testing';
import { BookingsService } from './bookings.service';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../shared/redis/redis.service';
import { UploadService } from '../upload/upload.service';
import { getQueueToken } from '@nestjs/bullmq';
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { BookingStatus, PaymentStatus, ScheduleStatus, TourType, ThaiRegion } from '@prisma/client';

describe('BookingsService', () => {
    let service: BookingsService;
    let prisma: jest.Mocked<PrismaService>;
    let redis: jest.Mocked<RedisService>;

    const mockPrismaService = {
        $transaction: jest.fn(),
        booking: {
            findMany: jest.fn(),
            count: jest.fn(),
            findUnique: jest.fn(),
            create: jest.fn(),
            updateMany: jest.fn(),
        },
        tourSchedule: {
            findUnique: jest.fn(),
            updateMany: jest.fn(),
            update: jest.fn(),
        },
        promotion: {
            findFirst: jest.fn(),
            updateMany: jest.fn(),
            update: jest.fn(),
        },
        bookingStatusHistory: {
            create: jest.fn(),
        },
        auditLog: {
            create: jest.fn(),
        },
    };

    const mockRedisService = {
        get: jest.fn(),
        set: jest.fn(),
        del: jest.fn(),
    };

    const mockUploadService = {
        uploadFile: jest.fn(),
        deleteFile: jest.fn(),
    };

    const mockQueue = {
        add: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                BookingsService,
                { provide: PrismaService, useValue: mockPrismaService },
                { provide: RedisService, useValue: mockRedisService },
                { provide: UploadService, useValue: mockUploadService },
                { provide: getQueueToken('auto-cancel-queue'), useValue: mockQueue },
            ],
        }).compile();

        service = module.get<BookingsService>(BookingsService);
        prisma = module.get(PrismaService) as any;
        redis = module.get(RedisService) as any;

        // Clear all mocks before each test
        jest.clearAllMocks();
    });

    describe('findMyBookings', () => {
        it('should return paginated user bookings and respect status filter', async () => {
            const mockBookings = [{ id: '1', userId: 'user-1', status: BookingStatus.PENDING }];
            mockPrismaService.booking.count.mockResolvedValue(1);
            mockPrismaService.booking.findMany.mockResolvedValue(mockBookings);

            const result = await service.findMyBookings('user-1', { page: 1, limit: 10, status: BookingStatus.PENDING });

            expect(mockPrismaService.booking.count).toHaveBeenCalledWith({
                where: { userId: 'user-1', status: BookingStatus.PENDING },
            });
            expect(mockPrismaService.booking.findMany).toHaveBeenCalledWith({
                where: { userId: 'user-1', status: BookingStatus.PENDING },
                skip: 0,
                take: 10,
                orderBy: { createdAt: 'desc' },
                include: expect.any(Object),
            });
            expect(result.data).toEqual(mockBookings);
            expect(result.meta.total).toBe(1);
        });
    });

    describe('findOne', () => {
        it('should return booking details if requested by owner', async () => {
            const mockBooking = { id: 'booking-1', userId: 'user-1' };
            mockPrismaService.booking.findUnique.mockResolvedValue(mockBooking);

            const result = await service.findOne('booking-1', 'user-1', 'CUSTOMER');
            expect(result).toEqual(mockBooking);
        });

        it('should throw ForbiddenException if requested by non-owner', async () => {
            const mockBooking = { id: 'booking-1', userId: 'user-2' };
            mockPrismaService.booking.findUnique.mockResolvedValue(mockBooking);

            await expect(service.findOne('booking-1', 'user-1', 'CUSTOMER')).rejects.toThrow(ForbiddenException);
        });

        it('should allow ADMIN to access any booking', async () => {
            const mockBooking = { id: 'booking-1', userId: 'user-2' };
            mockPrismaService.booking.findUnique.mockResolvedValue(mockBooking);

            const result = await service.findOne('booking-1', 'admin-1', 'ADMIN');
            expect(result).toEqual(mockBooking);
        });
    });

    describe('cancelBooking', () => {
        it('should throw ForbiddenException for non-admin returning non-owner cancellation', async () => {
            mockPrismaService.$transaction.mockImplementation(async (cb) => cb(prisma));
            const mockBooking = { id: 'bk-1', userId: 'user-2', version: 1, status: BookingStatus.PENDING };
            mockPrismaService.booking.findUnique.mockResolvedValue(mockBooking);

            await expect(service.cancelBooking('bk-1', 'user-1', 'CUSTOMER')).rejects.toThrow(ForbiddenException);
        });

        it('should throw ConflictException if booking is already confirmed or cancelled', async () => {
            mockPrismaService.$transaction.mockImplementation(async (cb) => cb(prisma));
            const mockBooking = { id: 'bk-1', userId: 'user-1', version: 1, status: BookingStatus.CONFIRMED, paymentStatus: PaymentStatus.PAID };
            mockPrismaService.booking.findUnique.mockResolvedValue(mockBooking);

            await expect(service.cancelBooking('bk-1', 'user-1', 'CUSTOMER')).rejects.toThrow(ConflictException);
        });

        it('should cancel booking, refund seats, and decrement promo', async () => {
            mockPrismaService.$transaction.mockImplementation(async (cb) => cb(prisma));

            const mockBooking = {
                id: 'bk-1', userId: 'user-1', version: 1,
                status: BookingStatus.PENDING,
                paymentStatus: PaymentStatus.UNPAID,
                scheduleId: 'sch-1', totalPeople: 2, promotionId: 'promo-1'
            };

            mockPrismaService.booking.findUnique.mockResolvedValue(mockBooking);
            mockPrismaService.booking.updateMany.mockResolvedValue({ count: 1 });

            const result = await service.cancelBooking('bk-1', 'user-1', 'CUSTOMER');

            expect(mockPrismaService.booking.updateMany).toHaveBeenCalledWith(expect.objectContaining({
                where: { id: 'bk-1', version: 1, status: { in: [BookingStatus.PENDING] } },
                data: expect.objectContaining({ status: BookingStatus.CANCELLED })
            }));

            expect(mockPrismaService.tourSchedule.update).toHaveBeenCalledWith({
                where: { id: 'sch-1' },
                data: { bookedSeats: { decrement: 2 } }
            });

            expect(mockPrismaService.promotion.update).toHaveBeenCalledWith({
                where: { id: 'promo-1' },
                data: { usedCount: { decrement: 1 } }
            });

            expect(result.success).toBe(true);
        });
    });

    describe('createBooking Edge Cases', () => {
        it('should enforce idempotency via Redis', async () => {
            const dto = { idempotencyKey: 'idemp-key', scheduleId: 'abc', totalPeople: 1, attendees: [], contactName: '', contactEmail: '', contactPhone: '' };
            mockRedisService.get.mockResolvedValue('existing-booking-id');

            await expect(service.createBooking(dto, 'user-1')).rejects.toThrow(ConflictException);
        });

        it('should guard against overselling', async () => {
            mockRedisService.get.mockResolvedValue(null);
            mockPrismaService.$transaction.mockImplementation(async (cb) => cb(prisma));

            const mockSchedule = {
                id: 'sch-1', maxSeats: 10, bookedSeats: 9, status: ScheduleStatus.AVAILABLE,
                startDate: new Date(Date.now() + 86400000), tour: { isActive: true, price: 1000 }
            };

            mockPrismaService.tourSchedule.findUnique.mockResolvedValue(mockSchedule);
            // Simulate atomic update failure
            mockPrismaService.tourSchedule.updateMany.mockResolvedValue({ count: 0 });

            const dto = { idempotencyKey: 'idemp-key', scheduleId: 'sch-1', totalPeople: 2, attendees: [{}, {}] } as any;

            await expect(service.createBooking(dto, 'user-1')).rejects.toThrow(/ที่นั่งไม่เพียงพอ/);
        });

        it('should fail if promotion limit is reached atomically', async () => {
            mockRedisService.get.mockResolvedValue(null);
            mockPrismaService.$transaction.mockImplementation(async (cb) => cb(prisma));

            const mockSchedule = {
                id: 'sch-1', maxSeats: 10, bookedSeats: 0, status: ScheduleStatus.AVAILABLE,
                startDate: new Date(Date.now() + 86400000), tour: { isActive: true, price: 1000 }
            };
            const mockPromo = { id: 'promo-1', code: 'DISCOUNT', maxUses: 100, usedCount: 100, isActive: true, startDate: new Date(Date.now() - 1000), endDate: new Date(Date.now() + 86400000), discountType: 'FIXED_AMOUNT', discountValue: 100 };

            mockPrismaService.tourSchedule.findUnique.mockResolvedValue(mockSchedule);
            mockPrismaService.tourSchedule.updateMany.mockResolvedValue({ count: 1 }); // seats acquired
            mockPrismaService.promotion.findFirst.mockResolvedValue(mockPromo);
            // Simulate Promo limit fail
            mockPrismaService.promotion.updateMany.mockResolvedValue({ count: 0 });

            const dto = { idempotencyKey: 'key', scheduleId: 'sch-1', totalPeople: 1, promotionCode: 'DISCOUNT', attendees: [{}] } as any;

            await expect(service.createBooking(dto, 'user-1')).rejects.toThrow(/ถูกใช้ครบจำนวนแล้ว/);
        });
    });
});
