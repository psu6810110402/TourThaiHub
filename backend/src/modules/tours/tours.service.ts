import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { Prisma, ThaiProvince } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { UploadService } from '../upload/upload.service';
import { RedisService } from '../../shared/redis/redis.service';

interface FindAllOptions {
  page?: number;
  limit?: number;
  category?: string;
  region?: string;
  province?: string;
  search?: string;
}

@Injectable()
export class ToursService {
  private readonly logger = new Logger(ToursService.name);
  private readonly CACHE_TTL = 60; // 60 seconds

  constructor(
    private prisma: PrismaService,
    private uploadService: UploadService,
    private redis: RedisService,
  ) { }

  // ── P2: Redis Cached Tour List + P5: Pagination ──
  async findAll(options: FindAllOptions = {}) {
    const { page = 1, limit = 12, category, region, province, search } = options;

    // Build cache key from query params
    const cacheKey = `tours:list:${page}:${limit}:${category || ''}:${region || ''}:${province || ''}:${search || ''}`;

    // Try Redis cache first
    const cached = await this.redis.get(cacheKey).catch(() => null);
    if (cached) {
      return JSON.parse(cached);
    }

    // Build where clause
    const where: Record<string, unknown> = { deletedAt: null, isActive: true };
    if (category) where.category = category;
    if (region) where.region = region;
    if (province) where.province = { contains: province };
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
        { province: { contains: search } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.tour.findMany({
        where,
        include: {
          schedules: {
            where: { deletedAt: null },
            orderBy: { startDate: 'asc' },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.tour.count({ where }),
    ]);

    const result = {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };

    // Cache result (TTL 60s)
    await this.redis
      .set(cacheKey, JSON.stringify(result), 'EX', this.CACHE_TTL)
      .catch((err) => this.logger.error('Redis cache set failed', err));

    return result;
  }

  async findPopular(limit: number = 5) {
    const cacheKey = `tours:popular:${limit}`;
    const cached = await this.redis.get(cacheKey).catch(() => null);
    if (cached) {
      return JSON.parse(cached);
    }

    // Get tours ordered by total booked seats across all active schedules
    const tours = await this.prisma.tour.findMany({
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

    // Calculate total bookings per tour and sort
    const toursWithBookings = tours.map(tour => {
      const totalBookings = tour.schedules.reduce((sum, schedule) => sum + schedule.bookedSeats, 0);
      return { ...tour, totalBookings };
    });

    toursWithBookings.sort((a, b) => b.totalBookings - a.totalBookings);

    // Get top N tours (and remove the temporary totalBookings field if not needed, but it might be useful)
    const result = {
      message: 'Get popular tours',
      data: toursWithBookings.slice(0, limit),
    };

    await this.redis
      .set(cacheKey, JSON.stringify(result), 'EX', this.CACHE_TTL)
      .catch((err) => this.logger.error('Redis cache set failed', err));

    return result;
  }

  async findOne(id: string) {
    // Try cache
    const cacheKey = `tours:detail:${id}`;
    const cached = await this.redis.get(cacheKey).catch(() => null);
    if (cached) {
      return JSON.parse(cached);
    }

    const tour = await this.prisma.tour.findUnique({
      where: { id },
      include: {
        schedules: {
          where: { deletedAt: null },
          orderBy: { startDate: 'asc' },
        },
      },
    });
    if (!tour) throw new NotFoundException('Tour not found');

    // Cache (TTL 60s)
    await this.redis
      .set(cacheKey, JSON.stringify(tour), 'EX', this.CACHE_TTL)
      .catch((err) => this.logger.error('Redis cache set failed', err));

    return tour;
  }

  async create(data: CreateTourDto, files: Express.Multer.File[]) {
    const { startDate, endDate, ...tourData } = data as any;
    const uploadedImages: string[] = [];
    if (files && files.length > 0) {
      for (const file of files) {
        const key = await this.uploadService.uploadFile(file);
        uploadedImages.push(key);
      }
    }

    const result = await this.prisma.tour.create({
      data: {
        ...tourData,
        province: data.province,
        startTime: data.startTime || null,
        endTime: data.endTime || null,

        // แปลง String วันที่เป็น Date Object หรือ null เพื่อป้องกัน Error 500
        startDate: (startDate && startDate !== "") ? new Date(startDate) : null,
        endDate: (endDate && endDate !== "") ? new Date(endDate) : null,

        // จัดการ Array และรูปภาพ
        images: uploadedImages,
        highlights: typeof data.highlights === 'string' ? JSON.parse(data.highlights) : (data.highlights || []),
        included: typeof data.included === 'string' ? JSON.parse(data.included) : (data.included || []),
        excluded: typeof data.excluded === 'string' ? JSON.parse(data.excluded) : (data.excluded || []),

        // 🛠️ Task 3.1: สร้างตารางเวลา (Schedule) เบื้องต้นหากมีระบุวันที่มา
        schedules: (startDate && startDate !== "") ? {
          create: {
            startDate: new Date(startDate),
            endDate: (endDate && endDate !== "") ? new Date(endDate) : new Date(startDate),
            startTime: data.startTime || "08:00",
            endTime: data.endTime || "17:00",
            maxSeats: Number(data.maxPeople) || 10,
            price: Number(data.price),
            status: 'AVAILABLE',
          }
        } : undefined,
      } as Prisma.TourCreateInput,
    });

    // Invalidate list cache
    await this.invalidateTourCache();

    return result;
  }

  async softDelete(id: string) {
    const tour = await this.prisma.tour.findUnique({ where: { id } });
    if (!tour) throw new NotFoundException('Tour not found');

    const result = await this.prisma.tour.update({
      where: { id },
      data: {
        isActive: false,
        deletedAt: new Date(),
      },
    });

    await this.invalidateTourCache(id);
    return result;
  }

  async update(id: string, data: UpdateTourDto) {
    const tour = await this.prisma.tour.findUnique({ where: { id } });
    if (!tour) throw new NotFoundException('Tour not found');

    const { highlights, included, excluded, images, ...rest } = data;

    const updateData: Record<string, unknown> = { ...rest };
    if (highlights) updateData.highlights = JSON.stringify(highlights);
    if (included) updateData.included = JSON.stringify(included);
    if (excluded) updateData.excluded = JSON.stringify(excluded);
    if (images) updateData.images = JSON.stringify(images);

    const result = await this.prisma.tour.update({
      where: { id },
      data: updateData,
    });

    await this.invalidateTourCache(id);
    return result;
  }

  // ═══════════════════════════════════════════════════════════
  // Admin: เพิ่มรูปภาพให้ทัวร์ (edit mode)
  // ═══════════════════════════════════════════════════════════
  async addImages(tourId: string, files: Express.Multer.File[]) {
    const tour = await this.prisma.tour.findUnique({ where: { id: tourId } });
    if (!tour) throw new NotFoundException('Tour not found');

    // Upload new files
    const newUrls: string[] = [];
    for (const file of files) {
      const url = await this.uploadService.uploadFile(file);
      newUrls.push(url);
    }

    // Parse existing images and append
    const existingImages: string[] = tour.images
      ? (typeof tour.images === 'string' ? JSON.parse(tour.images as string) : tour.images as string[])
      : [];

    const allImages = [...existingImages, ...newUrls];

    const result = await this.prisma.tour.update({
      where: { id: tourId },
      data: { images: JSON.stringify(allImages) },
    });

    await this.invalidateTourCache(tourId);
    return { message: `เพิ่ม ${newUrls.length} รูปเรียบร้อย`, images: allImages, data: result };
  }

  // ═══════════════════════════════════════════════════════════
  // Admin: ลบรูปภาพจากทัวร์
  // ═══════════════════════════════════════════════════════════
  async removeImages(tourId: string, imageUrls: string[]) {
    const tour = await this.prisma.tour.findUnique({ where: { id: tourId } });
    if (!tour) throw new NotFoundException('Tour not found');

    const existingImages: string[] = tour.images
      ? (typeof tour.images === 'string' ? JSON.parse(tour.images as string) : tour.images as string[])
      : [];

    // Filter out removed images
    const remainingImages = existingImages.filter((img) => !imageUrls.includes(img));

    const result = await this.prisma.tour.update({
      where: { id: tourId },
      data: { images: JSON.stringify(remainingImages) },
    });

    await this.invalidateTourCache(tourId);
    return { message: `ลบ ${imageUrls.length} รูปเรียบร้อย`, images: remainingImages, data: result };
  }

  // ═══════════════════════════════════════════════════════════
  // Admin: ดูรายชื่อลูกค้าแต่ละทัวร์
  // ═══════════════════════════════════════════════════════════
  async getTourBookings(tourId: string) {
    const tour = await this.prisma.tour.findUnique({ where: { id: tourId } });
    if (!tour) throw new NotFoundException('ไม่พบทัวร์นี้');

    const bookings = await this.prisma.booking.findMany({
      where: {
        schedule: {
          tourId,
        },
      },
      include: {
        attendees: {
          include: {
            allergy: true,
          },
        },
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        schedule: {
          select: {
            startDate: true,
            endDate: true,
            timeSlotName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return {
      success: true,
      tour: { id: tour.id, name: tour.name },
      data: bookings,
    };
  }

  // ═══════════════════════════════════════════════════════════
  // Admin: Clone Tour (ก๊อปปี้ทัวร์)
  // ═══════════════════════════════════════════════════════════
  async cloneTour(tourId: string) {
    const original = await this.prisma.tour.findUnique({
      where: { id: tourId },
      include: { schedules: true },
    });

    if (!original) throw new NotFoundException('ไม่พบทัวร์ต้นฉบับ');

    const cloned = await this.prisma.tour.create({
      data: {
        name: `${original.name} (Copy)`,
        description: original.description,
        price: original.price,
        duration: original.duration,
        location: original.location,
        images: original.images as Prisma.InputJsonValue,
        highlights: original.highlights as Prisma.InputJsonValue,
        included: original.included as Prisma.InputJsonValue,
        excluded: original.excluded as Prisma.InputJsonValue,
        type: original.type,
        category: original.category,
        province: original.province,
        region: original.region,
        minPeople: original.minPeople,
        maxPeople: original.maxPeople,
        isActive: false, // ปิดไว้ก่อนจนกว่าจะตั้งค่ารอบเสร็จ
        schedules: {
          create: original.schedules.map((schedule) => ({
            startDate: schedule.startDate,
            endDate: schedule.endDate,
            timeSlotName: schedule.timeSlotName,
            startTime: schedule.startTime,
            endTime: schedule.endTime,
            maxSeats: schedule.maxSeats,
            price: schedule.price,
            status: 'AVAILABLE',
          })),
        },
      },
    });

    await this.invalidateTourCache();

    return {
      success: true,
      message: 'โคลนทัวร์สำเร็จ',
      data: cloned,
    };
  }

  // ── Cache Invalidation ──
  private async invalidateTourCache(tourId?: string) {
    try {
      // Delete all list caches (prefix pattern)
      const keys = await this.redis.keys('tours:list:*');
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }

      // Invalidate popular list
      const popularKeys = await this.redis.keys('tours:popular:*');
      if (popularKeys.length > 0) {
        await this.redis.del(...popularKeys);
      }

      // Delete specific tour detail cache
      if (tourId) {
        await this.redis.del(`tours:detail:${tourId}`);
      }
    } catch (err) {
      this.logger.error('Tour cache invalidation failed', err);
    }
  }
}