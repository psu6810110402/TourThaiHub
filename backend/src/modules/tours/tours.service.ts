import { Injectable, NotFoundException, Logger } from '@nestjs/common';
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
          reviews: {
            select: { rating: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.tour.count({ where }),
    ]);

    const toursWithRating = data.map(tour => {
      const { reviews, ...rest } = tour;
      const totalReviews = reviews.length;
      const averageRating = totalReviews > 0
        ? Number((reviews.reduce((sum, rev) => sum + rev.rating, 0) / totalReviews).toFixed(1))
        : 0;
      return { ...rest, averageRating, totalReviews };
    });

    const result = {
      data: toursWithRating,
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

    const tourRaw = await this.prisma.tour.findUnique({
      where: { id },
      include: {
        schedules: {
          where: { deletedAt: null },
          orderBy: { startDate: 'asc' },
        },
        reviews: {
          select: { rating: true },
        },
      },
    });
    if (!tourRaw) throw new NotFoundException('Tour not found');

    const { reviews, ...rest } = tourRaw;
    const totalReviews = reviews.length;
    const averageRating = totalReviews > 0
      ? Number((reviews.reduce((sum, rev) => sum + rev.rating, 0) / totalReviews).toFixed(1))
      : 0;

    const tour = { ...rest, averageRating, totalReviews };

    // Cache (TTL 60s)
    await this.redis
      .set(cacheKey, JSON.stringify(tour), 'EX', this.CACHE_TTL)
      .catch((err) => this.logger.error('Redis cache set failed', err));

    return tour;
  }

  async create(data: CreateTourDto, files: Express.Multer.File[]) {
    const uploadedImages: string[] = [];
    if (files && files.length > 0) {
      for (const file of files) {
        const key = await this.uploadService.uploadFile(file);
        uploadedImages.push(key);
      }
    }

    const result = await this.prisma.tour.create({
      data: {
        ...data,
        images: JSON.stringify(uploadedImages),
        highlights: JSON.stringify(data.highlights || []),
        included: JSON.stringify(data.included || []),
        excluded: JSON.stringify(data.excluded || []),
      },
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
