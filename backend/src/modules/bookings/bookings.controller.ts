import {
  Controller,
  Post,
  Body,
  Param,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Get,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { RejectBookingDto } from './dto/update-booking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role, BookingStatus, PaymentStatus } from '@prisma/client';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { fileTypeFromBuffer } from 'file-type';
import { RequestUser } from '../auth/jwt.strategy';
import { Request } from 'express';

interface AuthenticatedRequest extends Request {
  user: RequestUser;
}

@ApiTags('bookings')
@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) { }

  // ── Customer: Create Booking ──
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new booking' })
  @ApiResponse({ status: 201, description: 'Booking created successfully.' })
  @ApiResponse({ status: 409, description: 'Seats unavailable or duplicate booking.' })
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async createBooking(
    @Body() dto: CreateBookingDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.bookingsService.createBooking(dto, req.user.userId);
  }

  // ── Customer: Calculate Price ──
  @Post('calculate-price')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Calculate booking price with promotions' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        scheduleId: { type: 'string', example: 'uuid-here' },
        totalPeople: { type: 'integer', example: 2 },
        promotionCode: { type: 'string', nullable: true },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Price calculated successfully.' })
  async calculatePrice(
    @Body('scheduleId') scheduleId: string,
    @Body('totalPeople') totalPeople: number,
    @Body('promotionCode') promotionCode?: string,
  ) {
    if (!scheduleId || !totalPeople) {
      throw new BadRequestException('Required fields: scheduleId, totalPeople');
    }
    return this.bookingsService.calculatePrice(scheduleId, totalPeople, promotionCode);
  }

  // ── Admin: List Bookings ──
  @Get('admin')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all bookings for admin dashboard' })
  @ApiQuery({ name: 'page', required: false, type: String, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: String, description: 'Items per page' })
  @ApiQuery({ name: 'status', required: false, enum: BookingStatus })
  @ApiQuery({ name: 'paymentStatus', required: false, enum: PaymentStatus })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Returns a list of all bookings.' })
  async getAdminBookings(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('status') status?: BookingStatus,
    @Query('paymentStatus') paymentStatus?: PaymentStatus,
    @Query('search') search?: string,
  ) {
    return this.bookingsService.findAllAdmin({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      status,
      paymentStatus,
      search,
    });
  }

  @Get('my')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  @ApiOperation({ summary: 'Get current user bookings with pagination and filter' })
  @ApiQuery({ name: 'page', required: false, type: String, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: String, description: 'Items per page' })
  @ApiQuery({ name: 'status', required: false, enum: BookingStatus })
  @ApiResponse({ status: 200, description: 'Returns all bookings belonging to the current user.' })
  async getMyBookings(
    @Req() req: AuthenticatedRequest,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('status') status?: BookingStatus,
  ) {
    return this.bookingsService.findMyBookings(req.user.userId, {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      status,
    });
  }

  @Get(':id')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  @ApiOperation({ summary: 'Get single booking details' })
  @ApiParam({ name: 'id', description: 'Booking ID' })
  @ApiResponse({ status: 200, description: 'Booking details retrieved successfully.' })
  @ApiResponse({ status: 403, description: 'Forbidden (Not owner or admin).' })
  @ApiResponse({ status: 404, description: 'Booking not found.' })
  async getBooking(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.bookingsService.findOne(id, req.user.userId, req.user.role);
  }

  // ── Customer: Cancel Booking ──
  @Post(':id/cancel')
  @Roles(Role.CUSTOMER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a booking' })
  @ApiParam({ name: 'id', description: 'Booking ID' })
  @ApiResponse({ status: 200, description: 'Booking cancelled successfully.' })
  @ApiResponse({ status: 400, description: 'Booking cannot be cancelled in current state.' })
  async cancelBooking(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    await this.bookingsService.cancelBooking(id, req.user.userId);
    return { message: 'Booking cancelled successfully' };
  }

  // ── Customer: Upload Payment Slip ──
  @Post(':id/payment')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Upload payment slip' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        slip: { type: 'string', format: 'binary' },
        version: { type: 'integer' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('slip', { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  async uploadPaymentSlip(
    @Param('id') bookingId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('version') currentVersion: string,
    @Req() req: AuthenticatedRequest,
  ) {
    if (!file) throw new BadRequestException('ไม่พบไฟล์สลิป');

    const versionInt = parseInt(currentVersion, 10);
    if (isNaN(versionInt)) {
      throw new BadRequestException('Version must be a number');
    }

    // Security: Check Magic Bytes
    const fileType = await fileTypeFromBuffer(file.buffer);
    if (!fileType || !['image/jpeg', 'image/png'].includes(fileType.mime)) {
      throw new BadRequestException(
        'อนุญาตเฉพาะไฟล์รูปภาพ (JPG, PNG) ที่ถูกต้องเท่านั้น',
      );
    }

    return this.bookingsService.submitPaymentSlip(
      bookingId,
      req.user.userId,
      versionInt,
      file,
    );
  }

  // ── Admin: Reject Booking ──
  @Post(':id/reject')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reject a booking payment slip' })
  @ApiResponse({
    status: 200,
    description: 'Booking rejected successfully.',
  })
  @ApiResponse({
    status: 409,
    description: 'Concurrent modification or invalid state.',
  })
  async rejectBooking(
    @Param('id') id: string,
    @Body() dto: RejectBookingDto,
    @Req() req: AuthenticatedRequest,
  ) {
    await this.bookingsService.rejectBooking(id, dto, req.user.userId);
    return { message: 'Booking rejected successfully' };
  }

  // ── Admin: Approve Booking ──
  @Post(':id/approve')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Approve a booking payment slip' })
  @ApiParam({ name: 'id', description: 'Booking ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: { version: { type: 'integer' } },
    }
  })
  @ApiResponse({ status: 200, description: 'Booking approved successfully.' })
  @ApiResponse({ status: 409, description: 'Version conflict.' })
  async approveBooking(
    @Param('id') id: string,
    @Body('version') version: number,
    @Req() req: AuthenticatedRequest,
  ) {
    await this.bookingsService.approveBooking(id, version, req.user.userId);
    return { message: 'Booking approved successfully' };
  }
}
