import { Body, Controller, Post, Get, Param, UseGuards, UsePipes, ValidationPipe, Req, Sse, MessageEvent } from '@nestjs/common';
import { Observable, interval } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { SchedulesService } from './schedules.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('schedules')
export class SchedulesController {
  constructor(private readonly schedulesService: SchedulesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  create(@Body() dto: CreateScheduleDto) {
    return this.schedulesService.create(dto);
  }

  @Post(':id/mass-cancel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async startMassCancel(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @Req() req: any
  ) {
    return this.schedulesService.triggerMassCancel(id, req.user.userId, reason);
  }

  @Sse(':id/cancel-progress')
  streamCancelProgress(@Param('id') id: string): Observable<MessageEvent> {
    return interval(1000).pipe(
      switchMap(async () => {
        const data = await this.schedulesService.getMassCancelProgress(id);
        return { data } as MessageEvent;
      })
    );
  }
}
