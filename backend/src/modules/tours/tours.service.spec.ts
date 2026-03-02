import { Test, TestingModule } from '@nestjs/testing';
import { ToursService } from './tours.service';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../shared/redis/redis.service';
import { UploadService } from '../upload/upload.service';

describe('ToursService', () => {
    let service: ToursService;
    let prismaService: PrismaService;
    let redisService: RedisService;

    const mockPrismaService = {
        tour: {
            findMany: jest.fn(),
            count: jest.fn(),
        },
    };

    const mockRedisService = {
        get: jest.fn(),
        set: jest.fn().mockResolvedValue('OK'),
        keys: jest.fn().mockResolvedValue([]),
        del: jest.fn().mockResolvedValue(1),
    };

    const mockUploadService = {
        uploadFile: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ToursService,
                { provide: PrismaService, useValue: mockPrismaService },
                { provide: RedisService, useValue: mockRedisService },
                { provide: UploadService, useValue: mockUploadService },
            ],
        }).compile();

        service = module.get<ToursService>(ToursService);
        prismaService = module.get<PrismaService>(PrismaService);
        redisService = module.get<RedisService>(RedisService);
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('findPopular', () => {
        it('should return cached popular tours if available', async () => {
            const mockCachedData = { message: 'Get popular tours', data: [{ id: '1' }] };
            mockRedisService.get.mockResolvedValue(JSON.stringify(mockCachedData));

            const result = await service.findPopular(5);

            expect(redisService.get).toHaveBeenCalledWith('tours:popular:5');
            expect(result).toEqual(mockCachedData);
            expect(prismaService.tour.findMany).not.toHaveBeenCalled();
        });

        it('should query prisma, calculate total bookings, sort, and cache when no cache exists', async () => {
            mockRedisService.get.mockResolvedValue(null);

            // Prisma returns 3 tours with varying schedule bookings
            const mockTours = [
                { id: '1', name: 'Tour A', schedules: [{ bookedSeats: 2 }, { bookedSeats: 3 }] }, // 5 total
                { id: '2', name: 'Tour B', schedules: [{ bookedSeats: 10 }] }, // 10 total
                { id: '3', name: 'Tour C', schedules: [{ bookedSeats: 1 }, { bookedSeats: 1 }] }, // 2 total
            ];

            mockPrismaService.tour.findMany.mockResolvedValue(mockTours);

            const result = await service.findPopular(2); // Ask for top 2

            expect(prismaService.tour.findMany).toHaveBeenCalledWith({
                where: {
                    deletedAt: null,
                    isActive: true,
                },
                include: {
                    schedules: {
                        where: { deletedAt: null },
                        select: { bookedSeats: true },
                    },
                },
            });

            // Assert sorting and limit
            expect(result.data.length).toBe(2);
            expect(result.data[0].id).toBe('2'); // Tour B (10 bookings)
            expect(result.data[0].totalBookings).toBe(10);
            expect(result.data[1].id).toBe('1'); // Tour A (5 bookings)
            expect(result.data[1].totalBookings).toBe(5);

            // Assert caching
            expect(redisService.set).toHaveBeenCalledWith(
                'tours:popular:2',
                JSON.stringify(result),
                'EX',
                60
            );
        });
    });
});
