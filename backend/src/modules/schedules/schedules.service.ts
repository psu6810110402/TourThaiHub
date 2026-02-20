import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class SchedulesService {
  constructor(
    private prisma: PrismaService,
    @InjectQueue('mass-cancel-queue') private massCancelQueue: Queue,
  ) {}

  async create(data: CreateScheduleDto) {
    return this.prisma.tourSchedule.create({
      data: {
        tourId: data.tourId,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        maxSeats: data.maxSeats,
        bookedSeats: 0,
      }
    });
  }

  async triggerMassCancel(scheduleId: string, adminId: string, reason: string) {
    const job = await this.massCancelQueue.add(
      'cancel-all',
      { scheduleId, adminId, reason },
      { jobId: `mass-cancel-${scheduleId}` } // Prevents duplicate concurrent jobs
    );
    return { jobId: job.id, message: 'Mass cancellation started' };
  }

  async getMassCancelProgress(scheduleId: string) {
    const job = await this.massCancelQueue.getJob(`mass-cancel-${scheduleId}`);
    if (!job) return { progress: 0, state: 'NOT_FOUND' };
    
    const progress = await job.progress;
    const state = await job.getState();
    return { 
       progress: typeof progress === 'number' ? progress : 0, 
       state 
    };
  }
}
