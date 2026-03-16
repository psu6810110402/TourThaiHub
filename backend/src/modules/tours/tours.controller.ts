import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Param,
  Query,
  UseGuards,
  UsePipes,
  ValidationPipe,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { SkipThrottle } from '@nestjs/throttler';
import { ToursService } from './tours.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('tours')
export class ToursController {
  constructor(private readonly toursService: ToursService) { }

  @Get()
  @SkipThrottle() // Public listing — cached, no need to throttle
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('category') category?: string,
    @Query('type') type?: string,
    @Query('region') region?: string,
    @Query('province') province?: string,
    @Query('search') search?: string,
    @Query('sortBy') sortBy?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('all') all?: string,
  ) {
    return this.toursService.findAll({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      category,
      type,
      region,
      province,
      search,
      sortBy,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      all: all === 'true',
    });
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @UseInterceptors(
    FilesInterceptor('images', 10, { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  create(
    @Body() createTourDto: CreateTourDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.toursService.create(createTourDto, files);
  }

  @Get('popular')
  @SkipThrottle()
  findPopular(@Query('limit') limit?: string) {
    return this.toursService.findPopular(limit ? parseInt(limit, 10) : 5);
  }

  @Get(':id')
  @SkipThrottle() // Public detail — cached
  findOne(@Param('id') id: string) {
    return this.toursService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  update(@Param('id') id: string, @Body() updateTourDto: UpdateTourDto) {
    return this.toursService.update(id, updateTourDto);
  }

  @Get(':id/bookings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async getTourBookings(@Param('id') tourId: string) {
    return this.toursService.getTourBookings(tourId);
  }

  @Post(':id/clone')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async cloneTour(@Param('id') tourId: string) {
    return this.toursService.cloneTour(tourId);
  }

  @Post(':id/clone-custom')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async cloneTourWithData(
    @Param('id') tourId: string,
    @Body() data: Partial<CreateTourDto>,
  ) {
    return this.toursService.cloneWithData(tourId, data);
  }

  // ── Tour Image Management ────────────────────────────────
  @Post(':id/images')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @UseInterceptors(
    FilesInterceptor('images', 10, { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  async addImages(
    @Param('id') tourId: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.toursService.addImages(tourId, files);
  }

  @Patch(':id/remove-images')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async removeImages(
    @Param('id') tourId: string,
    @Body('imageUrls') imageUrls: string[],
  ) {
    return this.toursService.removeImages(tourId, imageUrls);
  }

  @Patch(':id/soft-delete')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  softDelete(@Param('id') id: string) {
    return this.toursService.softDelete(id);
  }
}
