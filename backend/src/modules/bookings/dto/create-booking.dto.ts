import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  IsEmail,
  Matches,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Gender } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class BookingAttendeeDto {
  @ApiProperty({ example: 'Somchai' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  firstName: string;

  @ApiProperty({ example: 'Jaidee' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  lastName: string;

  @ApiProperty({ enum: Gender, example: Gender.MALE })
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({ example: '1990-01-01', description: 'ISO Date String (YYYY-MM-DD)' })
  @IsDateString()
  dateOfBirth: string; // ISO Date String (YYYY-MM-DD)

  @ApiPropertyOptional({ example: 'uuid-allergy-id' })
  @IsOptional()
  @IsUUID()
  allergyId?: string;
}

export class CreateBookingDto {
  @ApiProperty({ description: 'Unique idempotency key', example: 'idem-123' })
  @IsUUID()
  @IsNotEmpty()
  idempotencyKey: string;

  @ApiProperty({ description: 'Tour schedule ID', example: 'uuid-schedule-id' })
  @IsUUID()
  @IsNotEmpty()
  scheduleId: string;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  totalPeople: number;

  @ApiPropertyOptional({ example: 'SUMMER2026' })
  @IsOptional()
  @IsString()
  promotionCode?: string;

  @ApiProperty({ type: [BookingAttendeeDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BookingAttendeeDto)
  attendees: BookingAttendeeDto[];

  // Contact Info
  @ApiProperty({ example: 'Somsri Jaidee' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  contactName: string;

  @ApiProperty({ example: 'somsri@example.com' })
  @IsEmail()
  @IsNotEmpty()
  contactEmail: string;

  @ApiProperty({ example: '0812345678', description: 'Exactly 10 digits starting with 0' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^0[0-9]{9}$/, { message: 'Phone number must be exactly 10 digits starting with 0' })
  contactPhone: string;

  @ApiPropertyOptional({ example: 'Need wheelchair access' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  specialRequest?: string;
}
