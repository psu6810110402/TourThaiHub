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
  Min,
  ValidateNested,
} from 'class-validator';
import { Gender } from '@prisma/client';

export class BookingAttendeeDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsEnum(Gender)
  gender: Gender;

  @IsDateString()
  dateOfBirth: string; // ISO Date String (YYYY-MM-DD)

  @IsOptional()
  @IsUUID()
  allergyId?: string;
}

export class CreateBookingDto {
  @IsUUID()
  @IsNotEmpty()
  idempotencyKey: string;

  @IsUUID()
  @IsNotEmpty()
  scheduleId: string;

  @IsInt()
  @Min(1)
  totalPeople: number;

  @IsOptional()
  @IsString()
  promotionCode?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BookingAttendeeDto)
  attendees: BookingAttendeeDto[];

  // Contact Info
  @IsString()
  @IsNotEmpty()
  contactName: string;

  @IsString()
  @IsNotEmpty()
  contactEmail: string;

  @IsString()
  @IsNotEmpty()
  contactPhone: string;

  @IsOptional()
  @IsString()
  specialRequest?: string;
}
