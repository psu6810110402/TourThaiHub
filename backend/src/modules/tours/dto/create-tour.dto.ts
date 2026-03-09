import { IsArray, IsBoolean, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min, ValidateIf } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { TourType, TourCategory, ThaiRegion, ThaiProvince } from '@prisma/client';

export class CreateTourDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  price: number;

  @IsString()
  @IsNotEmpty()
  duration: string;

  @IsString()
  @IsNotEmpty()
  location: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  images?: string[];

  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => (typeof value === 'string' ? JSON.parse(value) : value))
  highlights: string[];

  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => (typeof value === 'string' ? JSON.parse(value) : value))
  included: string[];

  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => (typeof value === 'string' ? JSON.parse(value) : value))
  excluded: string[];

  @IsEnum(TourType)
  type: TourType;

  @IsEnum(TourCategory)
  @IsOptional()
  category?: TourCategory;

  @IsEnum(ThaiProvince)
  @IsOptional()
  province?: ThaiProvince;

  @IsEnum(ThaiRegion)
  @IsOptional()
  region?: ThaiRegion;

  @IsInt()
  @Min(1)
  @Type(() => Number)
  minPeople: number;

  @IsInt()
  @Min(1)
  @Type(() => Number)
  @ValidateIf((o) => o.maxPeople >= o.minPeople)
  maxPeople: number;

  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true || value === 1)
  isActive: boolean;

  @IsString()
  @IsOptional()
  startTime?: string; // เช่น "08:00"

  @IsString()
  @IsOptional()
  endTime?: string;   // เช่น "17:00"

  @IsString()
  @IsOptional()
  startDate?: string; // เช่น "2024-03-20"

  @IsString()
  @IsOptional()
  endDate?: string;   // เช่น "2024-03-22"
}
