import { Test, TestingModule } from '@nestjs/testing';
import { BookingsService } from '../bookings.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { NotificationsService } from '../../notifications/notifications.service';
import { UploadService } from '../../upload/upload.service';
import { RedisService } from '../../../shared/redis/redis.service';
import { getQueueToken } from '@nestjs/bullmq';
import { Prisma, BookingStatus, PaymentStatus } from '@prisma/client';

describe('Booking Lifecycle (Integration)', () => {
    let bookingsService: BookingsService;
    let prismaService: PrismaService;
    let notificationsService: NotificationsService;

    beforeAll(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                BookingsService,
                {
                    provide: PrismaService,
                    useValue: {
                        $transaction: jest.fn().mockImplementation(async (cb) => cb(prismaService)),
                        tourSchedule: { updateMany: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
                        booking: { create: jest.fn(), updateMany: jest.fn(), findUnique: jest.fn(), count: jest.fn(), findMany: jest.fn() },
                        bookingStatusHistory: { create: jest.fn() },
                        auditLog: { create: jest.fn() },
                        promotion: { findFirst: jest.fn(), updateMany: jest.fn(), update: jest.fn() },
                    },
                },
                {
                    provide: getQueueToken('auto-cancel-queue'),
                    useValue: { add: jest.fn() },
                },
                {
                    provide: UploadService,
                    useValue: { uploadFile: jest.fn(), deleteFile: jest.fn(), getPresignedUrl: jest.fn() },
                },
                {
                    provide: RedisService,
                    useValue: { set: jest.fn(), get: jest.fn(), del: jest.fn() },
                },
                {
                    provide: NotificationsService,
                    useValue: { createNotification: jest.fn() },
                },
            ],
        }).compile();

        bookingsService = module.get<BookingsService>(BookingsService);
        prismaService = module.get<PrismaService>(PrismaService);
        notificationsService = module.get<NotificationsService>(NotificationsService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should complete full booking lifecycle (create -> notify -> pay -> approve -> notify)', async () => {
        const mockUserId = 'user-123';
        const mockBookingId = 'booking-123';

        // --- 1. SET UP MOCKS ---
        // Redis Idempotency
        jest.spyOn(bookingsService['redis'], 'get').mockResolvedValue(null);
        jest.spyOn(bookingsService['redis'], 'set').mockResolvedValue('OK');
        jest.spyOn(bookingsService['redis'], 'del').mockResolvedValue(1);

        // Prisma: Create Booking Mocks
        const mockSchedule = {
            id: 'sched-1', maxSeats: 10, bookedSeats: 0, startDate: new Date(Date.now() + 86400000), status: 'AVAILABLE', deletedAt: null,
            tour: { id: 'tour-1', name: 'Test Tour', price: 1000, isActive: true, deletedAt: null }
        };
        jest.spyOn(prismaService.tourSchedule, 'findUnique').mockResolvedValue(mockSchedule as any);
        jest.spyOn(prismaService.tourSchedule, 'updateMany').mockResolvedValue({ count: 1 } as any);
        jest.spyOn(prismaService.booking, 'create').mockResolvedValue({ id: mockBookingId, bookingCode: 'BK123' } as any);

        // --- 2. CREATE BOOKING ---
        const dto = {
            idempotencyKey: 'idem-1', scheduleId: 'sched-1', totalPeople: 2, attendees: [{ firstName: 'A', lastName: 'B', gender: 'MALE' as any }, { firstName: 'C', lastName: 'D', gender: 'FEMALE' as any }],
            contactName: 'Contact', contactEmail: 'contact@email.com', contactPhone: '0812345678'
        };
        await bookingsService.createBooking(dto as any, mockUserId);

        // Verify Notification on Create
        expect(notificationsService.createNotification).toHaveBeenCalledWith(
            mockUserId,
            'สร้างรายการจองสำเร็จ',
            expect.stringContaining('สร้างแล้ว'),
            'SUCCESS',
            expect.any(String)
        );

        // --- 3. PAY ---
        const mockFile = {} as Express.Multer.File;
        jest.spyOn(bookingsService['uploadService'], 'uploadFile').mockResolvedValue('key.jpg');
        jest.spyOn(prismaService.booking, 'updateMany').mockResolvedValue({ count: 1 } as any);

        await bookingsService.submitPaymentSlip(mockBookingId, mockUserId, 0, mockFile);

        expect(prismaService.booking.updateMany).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({ paymentStatus: PaymentStatus.PENDING_VERIFICATION })
            })
        );

        // --- 4. APPROVE ---
        const mockAdminId = 'admin-123';
        jest.spyOn(prismaService.booking, 'findUnique').mockResolvedValue({ userId: mockUserId, bookingCode: 'BK123' } as any);
        await bookingsService.approveBooking(mockBookingId, 1, mockAdminId);

        expect(prismaService.booking.updateMany).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({ status: BookingStatus.CONFIRMED, paymentStatus: PaymentStatus.PAID })
            })
        );

        // Verify Notification on Approve
        expect(notificationsService.createNotification).toHaveBeenCalledWith(
            mockUserId,
            'อนุมัติการชำระเงินเรียบร้อย',
            expect.stringContaining('ได้รับการอนุมัติแล้ว'),
            'SUCCESS',
            expect.any(String)
        );
    });
});
