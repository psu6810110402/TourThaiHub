import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  Sse,
  UseGuards,
  UsePipes,
  ValidationPipe,
  MessageEvent,
} from '@nestjs/common';
import { Observable, interval } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { SchedulesService } from './schedules.service';
import {
  CreateScheduleDto,
  BulkCreateSchedulesDto,
  UpdateScheduleDto,
} from './dto/create-schedule.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { RequestUser } from '../auth/jwt.strategy';

interface AuthenticatedRequest extends Request {
  user: RequestUser;
}

@Controller('schedules')
export class SchedulesController {
  constructor(private readonly schedulesService: SchedulesService) { }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  create(@Body() dto: CreateScheduleDto) {
    return this.schedulesService.create(dto);
  }

  @Post('bulk')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  bulkCreate(@Body() dto: BulkCreateSchedulesDto) {
    return this.schedulesService.bulkCreate(dto);
  }

  /** Admin: get all schedules for a tour (including cancelled) */
  @Get('tour/:tourId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findByTour(@Param('tourId') tourId: string) {
    return this.schedulesService.findByTour(tourId);
  }

  /** Public: get available schedules for a tour */
  @Get('tour/:tourId/available')
  findAvailableByTour(@Param('tourId') tourId: string) {
    return this.schedulesService.findAvailableByTour(tourId);
  }

  /** Public/Customer: Atomic Seat Lock */
  @Post(':id/lock-seats')
  async lockSeats(
    @Param('id') id: string,
    @Body('seats') seats: number,
    @Body('idempotencyKey') idempotencyKey: string,
  ) {
    if (!seats || seats < 1 || !idempotencyKey) {
      throw new ValidationPipe().createExceptionFactory()([
        { property: 'seats/idempotencyKey', constraints: { required: 'seats and idempotencyKey are required' } }
      ]);
    }
    return this.schedulesService.lockSeats(id, seats, idempotencyKey);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  update(@Param('id') id: string, @Body() dto: UpdateScheduleDto) {
    return this.schedulesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  softDelete(@Param('id') id: string) {
    return this.schedulesService.softDelete(id);
  }

  @Post(':id/mass-cancel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  startMassCancel(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.schedulesService.triggerMassCancel(id, req.user.userId, reason);
  }

  @Sse(':id/cancel-progress')
  streamCancelProgress(@Param('id') id: string): Observable<MessageEvent> {
    return interval(1000).pipe(
      switchMap(async () => {
        const data = await this.schedulesService.getMassCancelProgress(id);
        return { data } as MessageEvent;
      }),
    );
  }
}
