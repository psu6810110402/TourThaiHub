import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { UploadService } from '../upload/upload.service';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../shared/redis/redis.service';

interface FindAllOptions {
  page?: number;
  limit?: number;
  category?: string;
  region?: string;
  province?: string;
  search?: string;
  maxPrice?: number;
  sortBy?: string;
  startTime?: string;
  endDate?: string;
  all?: boolean;
  type?: string;
}

@Injectable()
export class ToursService {
  private readonly logger = new Logger(ToursService.name);
  private readonly CACHE_TTL = 60; // 60 seconds

  constructor(
    private prisma: PrismaService,
    private uploadService: UploadService,
    private redis: RedisService,
    private configService: ConfigService,
  ) { }

  // ── P2: Redis Cached Tour List + P5: Pagination ──
  async findAll(options: FindAllOptions = {}) {
    const {
      page = 1,
      limit = 12,
      category,
      region,
      province,
      search,
      maxPrice,
      sortBy = 'newest',
      all = false,
      type
    } = options;

    // Build cache key from query params
    const cacheKey = `tours:list:${page}:${limit}:${category || ''}:${region || ''}:${province || ''}:${search || ''}:${maxPrice || ''}:${sortBy}:${all}:${type || ''}`;

    // Try Redis cache first
    const cached = await this.redis.get(cacheKey).catch(() => null);
    if (cached) {
      return JSON.parse(cached);
    }

    // Build where clause
    const where: Prisma.TourWhereInput = {
      deletedAt: null,
    };

    if (!all) {
      where.isActive = true;
    }

    if (category && category !== 'ทั้งหมด') {
      where.category = category as any;
    }

    if (region && region !== 'ทั้งหมด') {
      where.region = region as any;
    }

    if (province && province !== 'ทั้งหมด') {
      where.province = province as any;
    }

    if (maxPrice) {
      where.price = { lte: maxPrice };
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
      ];
    }

    if (type && type !== 'ทั้งหมด') {
      where.type = type as any;
    }

    // Build orderBy
    let orderBy: Prisma.TourOrderByWithRelationInput = { createdAt: 'desc' };

    switch (sortBy) {
      case 'rating_desc':
        orderBy = { averageRating: 'desc' };
        break;
      case 'popularity_desc':
        orderBy = { reviewCount: 'desc' };
        break;
      case 'price_asc':
        orderBy = { price: 'asc' };
        break;
      case 'price_desc':
        orderBy = { price: 'desc' };
        break;
      case 'newest':
      default:
        orderBy = { createdAt: 'desc' };
        break;
    }
    const [rawData, total] = await Promise.all([
      this.prisma.tour.findMany({
        where,
        include: {
          schedules: {
            where: { deletedAt: null },
            orderBy: { startDate: 'asc' },
          },
          reviews: {
            where: { deletedAt: null },
            select: { rating: true },
          },
          _count: {
            select: { reviews: true },
          },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.tour.count({ where }),
    ]);

    // Compute averageRating and reviewCount for each tour
    const data = rawData.map((tour) => {
      const reviewCount = tour._count.reviews;
      const avgRating =
        reviewCount > 0
          ? tour.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
          : 0;
      const { reviews: _reviews, _count, ...rest } = tour;
      const images = (Array.isArray(rest.images) ? rest.images : []).map(img => this.uploadService.getPublicUrl(img as string));
      return { ...rest, images, reviewCount, averageRating: Math.min(5, Math.round(avgRating * 10) / 10) };
    });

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
          orderBy: { startDate: 'asc' },
        },
        reviews: {
          where: { deletedAt: null },
          select: { rating: true },
        },
        _count: {
          select: { reviews: true },
        },
      },
    });

    // Calculate total bookings per tour, add reviewCount/averageRating, and sort
    const toursWithBookings = tours.map(tour => {
      const totalBookings = tour.schedules.reduce((sum, schedule) => sum + schedule.bookedSeats, 0);
      const reviewCount = tour._count.reviews;
      const avgRating = reviewCount > 0
        ? tour.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
        : 0;
      const { reviews: _reviews, _count, ...rest } = tour;
      const images = (Array.isArray(rest.images) ? rest.images : []).map(img => this.uploadService.getPublicUrl(img as string));
      return {
        ...rest,
        images,
        totalBookings,
        reviewCount,
        averageRating: Math.min(5, Math.round(avgRating * 10) / 10),
      };
    });

    toursWithBookings.sort((a, b) => b.totalBookings - a.totalBookings);

    // Get top N tours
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
        reviews: {
          where: { deletedAt: null },
          select: { rating: true },
        },
        _count: {
          select: { reviews: true },
        },
      },
    });
    if (!tour) throw new NotFoundException('Tour not found');

    const reviewCount = tour._count.reviews;
    const avgRating = reviewCount > 0
      ? tour.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
      : 0;

    const { reviews: _reviews, _count, ...rest } = tour;
    const images = (Array.isArray(rest.images) ? rest.images : []).map(img => this.uploadService.getPublicUrl(img as string));
    const result = {
      ...rest,
      images,
      reviewCount,
      averageRating: Math.min(5, Math.round(avgRating * 10) / 10)
    };

    // Cache (TTL 60s)
    await this.redis
      .set(cacheKey, JSON.stringify(result), 'EX', this.CACHE_TTL)
      .catch((err) => this.logger.error('Redis cache set failed', err));

    return result;
  }

  async create(data: CreateTourDto, files: Express.Multer.File[]) {
    // 1. จัดการเรื่องรูปภาพ (Task 4.4 - Image Upload)
    const uploadedImages: string[] = [];
    if (files && files.length > 0) {
      for (const file of files) {
        const key = await this.uploadService.uploadFile(file, 'tours');
        uploadedImages.push(key);
      }
    }

    // 2. แยกข้อมูลวันที่ออกมาจัดการเป็นพิเศษ (Task 2.3 - Fix 500 Error)
    const { startDate, endDate, ...restData } = data;

    const result = await this.prisma.tour.create({
      data: {
        ...restData,
        // แปลงข้อมูลตัวเลขให้ถูกต้อง
        price: Number(data.price),
        minPeople: Number(data.minPeople) || 1,
        maxPeople: Number(data.maxPeople) || 10,

        // จัดการค่า Boolean
        isActive: String(data.isActive) === 'true',

        // จัดการข้อมูลจังหวัดและเวลา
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
      },
    });

    // 3. ล้าง Cache (Task 2.3)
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

    const { highlights, included, excluded, images, startDate, endDate, ...rest } = data;

    const updateData: Record<string, unknown> = { ...rest };

    if (highlights) updateData.highlights = highlights;
    if (included) updateData.included = included;
    if (excluded) updateData.excluded = excluded;
    
    // Sanitize image list if provided: convert URLs back to keys to prevent DB pollution
    if (images && Array.isArray(images)) {
      updateData.images = images.map(img => this.uploadService.extractKeyFromUrl(img));
    }

    // Handle Dates safely
    if (startDate !== undefined) {
      updateData.startDate = (startDate && startDate !== "") ? new Date(startDate) : null;
    }
    if (endDate !== undefined) {
      updateData.endDate = (endDate && endDate !== "") ? new Date(endDate) : null;
    }

    if (data.startTime !== undefined) updateData.startTime = data.startTime;
    if (data.endTime !== undefined) updateData.endTime = data.endTime;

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
      const url = await this.uploadService.uploadFile(file, 'tours');
      newUrls.push(url);
    }

    // Parse existing images and append
    const existingImages: string[] = tour.images
      ? (typeof tour.images === 'string' ? JSON.parse(tour.images as string) : tour.images as string[])
      : [];

    const allImages = [...existingImages, ...newUrls];

    const result = await this.prisma.tour.update({
      where: { id: tourId },
      data: { images: allImages },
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

    // 1. Delete from S3
    for (const url of imageUrls) {
      const key = this.uploadService.extractKeyFromUrl(url);
      if (key) {
        await this.uploadService.deleteFile(key).catch(err => 
          this.logger.warn(`Failed to delete S3 file ${key}: ${err.message}`)
        );
      }
    }

    // 2. Update DB
    const inputKeys = imageUrls.map(url => this.uploadService.extractKeyFromUrl(url));
    const remainingImages = existingImages.filter((img) => !inputKeys.includes(img));

    const result = await this.prisma.tour.update({
      where: { id: tourId },
      data: { images: remainingImages },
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

    return this.cloneWithData(tourId, {
      name: `${original.name} (Copy)`,
      isActive: false,
    });
  }

  // ═══════════════════════════════════════════════════════════
  // Admin: Clone Tour with custom data
  // ═══════════════════════════════════════════════════════════
  async cloneWithData(tourId: string, data: Partial<CreateTourDto>) {
    const original = await this.prisma.tour.findUnique({
      where: { id: tourId },
      include: { schedules: true },
    });

    if (!original) throw new NotFoundException('ไม่พบทัวร์ต้นฉบับ');

    // Convert date strings to Date objects for the Tour model if they exist in data and are not empty
    const startDate = (data.startDate && data.startDate.trim() !== '') ? new Date(data.startDate) : original.startDate;
    const endDate = (data.endDate && data.endDate.trim() !== '') ? new Date(data.endDate) : original.endDate;

    const cloned = await this.prisma.tour.create({
      data: {
        name: data.name || `${original.name} (Copy)`,
        description: data.description || original.description,
        price: data.price !== undefined && !isNaN(Number(data.price)) ? Number(data.price) : original.price,
        duration: data.duration || original.duration,
        location: data.location || original.location,
        images: (data as any).images || original.images,
        highlights: data.highlights || original.highlights as Prisma.InputJsonValue,
        included: data.included || original.included as Prisma.InputJsonValue,
        excluded: data.excluded || original.excluded as Prisma.InputJsonValue,
        type: data.type || original.type,
        category: data.category || original.category,
        province: data.province || original.province,
        region: data.region || original.region,
        startTime: data.startTime || original.startTime,
        endTime: data.endTime || original.endTime,
        startDate: startDate,
        endDate: endDate,
        minPeople: data.minPeople !== undefined && !isNaN(Number(data.minPeople)) ? Number(data.minPeople) : original.minPeople,
        maxPeople: data.maxPeople !== undefined && !isNaN(Number(data.maxPeople)) ? Number(data.maxPeople) : original.maxPeople,
        isActive: data.isActive !== undefined ? data.isActive : false,
        schedules: {
          create: original.schedules.map((schedule) => ({
            startDate: schedule.startDate,
            endDate: schedule.endDate,
            timeSlotName: schedule.timeSlotName,
            startTime: schedule.startTime,
            endTime: schedule.endTime,
            maxSeats: data.maxPeople !== undefined && !isNaN(Number(data.maxPeople)) ? Number(data.maxPeople) : schedule.maxSeats,
            price: data.price !== undefined && !isNaN(Number(data.price)) ? Number(data.price) : schedule.price,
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
