import { IsArray, IsBoolean, IsEnum, IsInt, IsNotEmpty, IsNumber, IsString, Min, ValidateIf, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { TourType } from '@prisma/client';

export class CreateTourDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price: number;

  @IsString()
  @IsNotEmpty()
  duration: string;

  @IsString()
  @IsNotEmpty()
  location: string;

  @IsArray()
  @IsString({ each: true })
  images: string[];

  @IsArray()
  @IsString({ each: true })
  highlights: string[];

  @IsArray()
  @IsString({ each: true })
  included: string[];

  @IsArray()
  @IsString({ each: true })
  excluded: string[];

  @IsEnum(TourType)
  type: TourType;

  @IsInt()
  @Min(1)
  minPeople: number;

  @IsInt()
  @Min(1)
  @ValidateIf((o) => o.maxPeople >= o.minPeople)
  maxPeople: number;

  @IsBoolean()
  isActive: boolean;
}
