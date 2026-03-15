import {
  Controller, Get, Post, Patch, Param, Body, UseGuards, UsePipes, ValidationPipe, Query
} from '@nestjs/common';
import { PromotionsService } from './promotions.service';
import { CreatePromotionDto } from './dto/create-promotion.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('promotions')
export class PromotionsController {
  constructor(private readonly promotionsService: PromotionsService) { }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findAll() {
    return this.promotionsService.findAll();
  }

  @Get('active')
  findActive() {
    return this.promotionsService.findActive();
  }
  // เพิ่มโค้ดส่วนลดมาล่ะ
  @Get('validate/:code')
  @Roles(Role.ADMIN, Role.CUSTOMER)
  validatePromotion(
    @Param('code') code: string,
    @Query('amount') amount?: string,
  ) {
    const totalAmount = amount ? parseFloat(amount) : 0;
    return this.promotionsService.validatePromotion(code, totalAmount);
  }


  @Post()
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  create(@Body() dto: CreatePromotionDto) {
    return this.promotionsService.create(dto);
  }

  @Patch(':id/toggle')
  toggleActive(@Param('id') id: string) {
    return this.promotionsService.toggleActive(id);
  }

  @Patch(':id/soft-delete')
  softDelete(@Param('id') id: string) {
    return this.promotionsService.softDelete(id);
  }
}
