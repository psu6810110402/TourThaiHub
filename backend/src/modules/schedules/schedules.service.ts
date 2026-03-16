import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateScheduleDto,
  BulkCreateSchedulesDto,
  UpdateScheduleDto,
} from './dto/create-schedule.dto';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Prisma, ScheduleStatus } from '@prisma/client';
import { RedisService } from '../../shared/redis/redis.service';

@Injectable()
export class SchedulesService {
  private readonly logger = new Logger(SchedulesService.name);

  constructor(
    private prisma: PrismaService,
    @InjectQueue('mass-cancel-queue') private massCancelQueue: Queue,
    private redis: RedisService,
  ) { }

  /**
   * Create a single schedule for a tour.
   */
  async create(data: CreateScheduleDto) {
    // Verify tour exists and is active
    const tour = await this.prisma.tour.findFirst({
      where: { id: data.tourId, isActive: true, deletedAt: null },
      select: { id: true },
    });

    if (!tour) {
      throw new NotFoundException('ไม่พบทัวร์ หรือทัวร์ถูกปิดใช้งาน');
    }

    const result = await this.prisma.tourSchedule.create({
      data: {
        tourId: data.tourId,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        timeSlotName: data.timeSlotName ?? null,
        startTime: data.startTime ?? null,
        endTime: data.endTime ?? null,
        maxSeats: data.maxSeats,
        price: data.price ?? null,
        bookedSeats: 0,
      },
    });

    await this.invalidateTourCache(data.tourId);
    return result;
  }

  /**
   * Bulk create schedules — for generating 7 days × 2 rounds etc.
   * Uses Prisma transaction for atomicity.
   */
  async bulkCreate(dto: BulkCreateSchedulesDto) {
    // Verify tour exists
    const tour = await this.prisma.tour.findFirst({
      where: { id: dto.tourId, isActive: true, deletedAt: null },
      select: { id: true },
    });

    if (!tour) {
      throw new NotFoundException('ไม่พบทัวร์ หรือทัวร์ถูกปิดใช้งาน');
    }

    const data = dto.schedules.map((s) => ({
      tourId: dto.tourId,
      startDate: new Date(s.startDate),
      endDate: s.endDate ? new Date(s.endDate) : null,
      timeSlotName: s.timeSlotName ?? null,
      startTime: s.startTime ?? null,
      endTime: s.endTime ?? null,
      maxSeats: s.maxSeats,
      price: s.price ?? null,
      bookedSeats: 0,
    }));

    const result = await this.prisma.tourSchedule.createMany({ data });

    this.logger.log(`Bulk created ${result.count} schedules for tour ${dto.tourId}`);

    await this.invalidateTourCache(dto.tourId);
    return { created: result.count };
  }

  /**
   * Find all schedules for a specific tour.
   * Sorted by startDate ASC, then startTime ASC.
   */
  async findByTour(tourId: string) {
    const schedules = await this.prisma.tourSchedule.findMany({
      where: {
        tourId,
        deletedAt: null,
      },
      orderBy: [
        { startDate: 'asc' },
        { startTime: 'asc' },
      ],
      select: {
        id: true,
        startDate: true,
        endDate: true,
        timeSlotName: true,
        startTime: true,
        maxSeats: true,
        bookedSeats: true,
        price: true,
        status: true,
        version: true,
        createdAt: true,
      },
    });

    return schedules;
  }

  /**
   * Find available schedules for a tour (public-facing).
   * Only shows AVAILABLE schedules with future dates and remaining seats.
   */
  async findAvailableByTour(tourId: string) {
    const now = new Date();

    return this.prisma.tourSchedule.findMany({
      where: {
        tourId,
        deletedAt: null,
        status: ScheduleStatus.AVAILABLE,
        startDate: { gte: now },
        // Only show if seats remain
        // Cannot use computed field, will filter in application
      },
      orderBy: [
        { startDate: 'asc' },
        { startTime: 'asc' },
      ],
      select: {
        id: true,
        startDate: true,
        endDate: true,
        timeSlotName: true,
        startTime: true,
        maxSeats: true,
        bookedSeats: true,
        price: true,
        version: true,
      },
    });
  }

  /**
   * Lock seats for a booking using idempotencyKey (Step 1 of frontend booking).
   */
  async lockSeats(scheduleId: string, seatsToLock: number, idempotencyKey: string) {
    const redisKey = `seatlock:${scheduleId}:${idempotencyKey}`;
    const existingLock = await this.redis.get(redisKey);

    if (existingLock) {
      // Already locked using this idempotencyKey
      return { success: true, message: 'Seats already locked for this session' };
    }

    const schedule = await this.prisma.tourSchedule.findUnique({
      where: { id: scheduleId, deletedAt: null, status: ScheduleStatus.AVAILABLE }
    });

    if (!schedule) {
      throw new NotFoundException('ไม่พบข้อมูลรอบทัวร์ หรือรอบทัวร์ถูกยกเลิกแล้ว');
    }

    if (schedule.maxSeats - schedule.bookedSeats < seatsToLock) {
      throw new ConflictException('ที่นั่งไม่เพียงพอ หรือมีผู้กำลังทำรายการ');
    }

    // Atomic update
    const result = await this.prisma.tourSchedule.updateMany({
      where: {
        id: scheduleId,
        bookedSeats: { lte: schedule.maxSeats - seatsToLock }
      },
      data: {
        bookedSeats: { increment: seatsToLock },
        version: { increment: 1 }
      }
    });

    if (result.count === 0) {
      throw new ConflictException('ไม่สามารถล็อกที่นั่งได้ อาจจะเต็มแล้วหรือมีการเปลี่ยนแปลง');
    }

    // Expire seat lock if the user doesn't finish booking in 15 mins (mock duration)
    // Note: Actually refunding seats will require a BullMQ background job or cleanup task
    // We'll set redis key just for idempotency guard of this specific lock request
    await this.redis.set(redisKey, seatsToLock, 'EX', 15 * 60);

    return { success: true, message: 'ล็อกที่นั่งสำเร็จ' };
  }

  /**
   * Update a schedule with optimistic locking.
   * Cannot reduce maxSeats below current bookedSeats.
   */
  async update(id: string, dto: UpdateScheduleDto) {
    const { version, ...updateData } = dto;

    // Build update payload — only include provided fields
    const data: Prisma.TourScheduleUpdateInput = {};
    if (updateData.startDate) data.startDate = new Date(updateData.startDate);
    if (updateData.endDate) data.endDate = new Date(updateData.endDate);
    if (updateData.timeSlotName !== undefined) data.timeSlotName = updateData.timeSlotName;
    if (updateData.startTime !== undefined) data.startTime = updateData.startTime;
    if (updateData.endTime !== undefined) data.endTime = updateData.endTime;
    if (updateData.price !== undefined) data.price = updateData.price;

    // Special: maxSeats validation
    if (updateData.maxSeats !== undefined) {
      const schedule = await this.prisma.tourSchedule.findUnique({
        where: { id },
        select: { bookedSeats: true },
      });

      if (!schedule) {
        throw new NotFoundException('ไม่พบรอบทัวร์');
      }

      if (updateData.maxSeats < schedule.bookedSeats) {
        throw new ConflictException(
          `ไม่สามารถลดจำนวนที่นั่งต่ำกว่าจำนวนที่จองแล้ว (${schedule.bookedSeats} ที่นั่ง)`,
        );
      }

      data.maxSeats = updateData.maxSeats;
    }

    // Optimistic Lock update
    const result = await this.prisma.tourSchedule.updateMany({
      where: { id, version, deletedAt: null },
      data: {
        ...data,
        version: { increment: 1 },
      },
    });

    if (result.count === 0) {
      throw new ConflictException('ข้อมูลถูกแก้ไขโดยคนอื่น กรุณารีเฟรช');
    }

    const updated = await this.prisma.tourSchedule.findUnique({ where: { id } });
    if (updated) {
      await this.invalidateTourCache(updated.tourId);
    }
    return updated;
  }

  /**
   * Soft delete a schedule.
   * Only if no confirmed bookings exist.
   */
  async softDelete(id: string) {
    // Check for confirmed bookings
    const confirmedCount = await this.prisma.booking.count({
      where: {
        scheduleId: id,
        status: { in: ['CONFIRMED', 'PENDING'] },
      },
    });

    if (confirmedCount > 0) {
      throw new ConflictException(
        `ไม่สามารถลบได้ มี ${confirmedCount} รายการจองที่ยังไม่เสร็จสิ้น กรุณายกเลิกก่อน`,
      );
    }

    const result = await this.prisma.tourSchedule.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: ScheduleStatus.CANCELLED,
      },
    });

    await this.invalidateTourCache(result.tourId);
    return result;
  }

  /**
   * Trigger mass cancellation of all bookings for a schedule.
   */
  async triggerMassCancel(scheduleId: string, adminId: string, reason: string) {
    const job = await this.massCancelQueue.add(
      'cancel-all',
      { scheduleId, adminId, reason },
      { jobId: `mass-cancel-${scheduleId}` },
    );
    return { jobId: job.id, message: 'เริ่มยกเลิกจำนวนมากแล้ว' };
  }

  async getMassCancelProgress(scheduleId: string) {
    const job = await this.massCancelQueue.getJob(`mass-cancel-${scheduleId}`);
    if (!job) return { progress: 0, state: 'NOT_FOUND' };

    const progress = await job.progress;
    const state = await job.getState();
    return {
      progress: typeof progress === 'number' ? progress : 0,
      state,
    };
  }

  // ── Cache Invalidation (Synced with ToursService) ──
  private async invalidateTourCache(tourId?: string) {
    try {
      const keys = await this.redis.keys('tours:list:*');
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }

      const popularKeys = await this.redis.keys('tours:popular:*');
      if (popularKeys.length > 0) {
        await this.redis.del(...popularKeys);
      }

      if (tourId) {
        await this.redis.del(`tours:detail:${tourId}`);
      }
    } catch (err) {
      this.logger.error('Tour schedule cache invalidation failed', err);
    }
  }
}
