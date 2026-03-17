import { Controller, Patch, Param, Body, UseGuards, UnauthorizedException, Get, Post, Delete, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Patch('users/:id/role')
  @Roles(Role.ADMIN)
  async updateUserRole(@Param('id') userId: string, @Body('role') newRole: Role) {
    if (!Object.values(Role).includes(newRole)) {
      throw new UnauthorizedException('Invalid role specified');
    }
    return this.adminService.updateUserRole(userId, newRole);
  }

  @Get('users')
  @Roles(Role.ADMIN)
  async getUsers(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('search') search?: string,
  ) {
    return this.adminService.getUsers(parseInt(page, 10), parseInt(limit, 10), search);
  }

  @Patch('users/:id/toggle')
  @Roles(Role.ADMIN)
  async toggleUserStatus(@Param('id') userId: string) {
    return this.adminService.toggleUserStatus(userId);
  }

  @Get('dashboard/kpis')
  @Roles(Role.ADMIN)
  async getDashboardKPIs() {
    return this.adminService.getDashboardKPIs();
  }

  @Get('dashboard/demographics')
  @Roles(Role.ADMIN)
  async getDemographics() {
    return this.adminService.getDemographics();
  }

  @Get('dashboard/promotions/funnel')
  @Roles(Role.ADMIN)
  async getPromotionFunnel() {
    return this.adminService.getPromotionFunnel();
  }

  @Get('notifications')
  @Roles(Role.ADMIN)
  async getNotifications() {
    return this.adminService.getNotifications();
  }

  // ── Audit Logs ────────────────────────────────────────────
  @Get('audit-logs')
  @Roles(Role.ADMIN)
  async getAuditLogs(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.adminService.getAuditLogs(parseInt(page, 10), parseInt(limit, 10));
  }

  @Get('schedules/:id/attendees')
  @Roles(Role.ADMIN)
  async getScheduleAttendees(
    @Param('id') scheduleId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.adminService.getScheduleAttendees(scheduleId, parseInt(page, 10), parseInt(limit, 10));
  }

  // ── Attendee Edit ─────────────────────────────────────────
  @Patch('attendees/:id')
  @Roles(Role.ADMIN)
  async updateAttendee(
    @Param('id') attendeeId: string,
    @Body() body: { firstName?: string; lastName?: string; gender?: string; dateOfBirth?: string; allergyId?: string | null },
  ) {
    return this.adminService.updateAttendee(attendeeId, body);
  }

  // ── Allergy Master Data ───────────────────────────────────
  @Get('allergies')
  @Roles(Role.ADMIN)
  async getAllergies() {
    return this.adminService.getAllergies();
  }

  @Post('allergies')
  @Roles(Role.ADMIN)
  async createAllergy(@Body() body: { name: string; description?: string }) {
    return this.adminService.createAllergy(body.name, body.description);
  }

  @Delete('allergies/:id')
  @Roles(Role.ADMIN)
  async softDeleteAllergy(@Param('id') id: string) {
    return this.adminService.softDeleteAllergy(id);
  }
}
