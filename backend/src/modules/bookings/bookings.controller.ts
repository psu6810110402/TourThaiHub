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
import { RejectBookingDto, RequestRefundDto } from './dto/update-booking.dto';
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

  // ── Admin: Pending Verification (Priority Alerts) ──
  @Get('pending-verification')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get bookings pending payment verification (for dashboard alerts)' })
  async getPendingVerification() {
    return this.bookingsService.getPendingVerification();
  }

  // ── Admin: List Bookings ──
  @Get('admin')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all bookings for admin dashboard' })
  async getAdminBookings(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('status') status?: BookingStatus,
    @Query('paymentStatus') paymentStatus?: PaymentStatus,
    @Query('search') search?: string,
    @Query('tourId') tourId?: string,
    @Query('scheduleId') scheduleId?: string,
    @Query('todayOnly') todayOnly?: string,
  ) {
    return this.bookingsService.findAllAdmin({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      status,
      paymentStatus,
      search,
      tourId,
      scheduleId,
      todayOnly: todayOnly === 'true',
    });
  }

  @Get('my-bookings')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  @ApiOperation({ summary: 'Get current user bookings' })
  async getMyBookings(@Req() req: AuthenticatedRequest) {
    return this.bookingsService.findMyBookings(req.user.userId);
  }

  @Get(':id')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  @ApiOperation({ summary: 'Get single booking details' })
  async getBooking(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.bookingsService.findOne(id, req.user.userId, req.user.role);
  }

  // ── Customer: Cancel Booking ──
  @Post(':id/cancel')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a pending booking (customer)' })
  @ApiResponse({ status: 200, description: 'Booking cancelled successfully.' })
  @ApiResponse({ status: 409, description: 'Booking cannot be cancelled (wrong status or not owner).' })
  async cancelBooking(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    await this.bookingsService.customerCancel(id, req.user.userId);
    return { message: 'Booking cancelled successfully' };
  }

  // ── Customer: Request Refund ──
  @Post(':id/refund')
  @Roles(Role.CUSTOMER, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request a refund for a confirmed booking' })
  async requestRefund(
    @Param('id') id: string,
    @Body() dto: RequestRefundDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.bookingsService.requestRefund(id, dto, req.user.userId);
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

    // Security: Check Magic Bytes (Temporarily disabled due to file-type library parsing issues with certain React Native/Web payloads)
    // const fileType = await fileTypeFromBuffer(file.buffer);
    // if (!fileType || !['image/jpeg', 'image/png'].includes(fileType.mime)) {
    //   throw new BadRequestException(
    //     'อนุญาตเฉพาะไฟล์รูปภาพ (JPG, PNG) ที่ถูกต้องเท่านั้น',
    //   );
    // }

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
  async approveBooking(
    @Param('id') id: string,
    @Body('version') version: number,
    @Req() req: AuthenticatedRequest,
  ) {
    await this.bookingsService.approveBooking(id, version, req.user.userId);
    return { message: 'Booking approved successfully' };
  }

  // ── Admin: Cancel Booking ──
  @Post(':id/admin-cancel')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel any booking by admin' })
  async adminCancelBooking(
    @Param('id') id: string,
    @Body() dto: { version: number; reason: string },
    @Req() req: AuthenticatedRequest,
  ) {
    await this.bookingsService.adminCancel(id, dto.reason, dto.version, req.user.userId);
    return { message: 'Booking cancelled by admin successfully' };
  }

  // ── Admin: Hard Delete Booking ──
  @Post(':id/hard-delete')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Hard delete a cancelled booking' })
  async hardDeleteBooking(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    await this.bookingsService.hardDeleteBooking(id, req.user.userId);
    return { message: 'Booking deleted permanently' };
  }
}
