import { Controller, Patch, Param, Body, UseGuards, UnauthorizedException, Get } from '@nestjs/common';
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
  @Roles(Role.ADMIN) // Note: In a real app this might be SUPER_ADMIN, but we only have ADMIN and CUSTOMER in schema
  async updateUserRole(@Param('id') userId: string, @Body('role') newRole: Role) {
    if (!Object.values(Role).includes(newRole)) {
      throw new UnauthorizedException('Invalid role specified');
    }
    return this.adminService.updateUserRole(userId, newRole);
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
}
