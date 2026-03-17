import { IsInt, Min, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RejectBookingDto {
  @ApiProperty({ description: 'Optimistic locking version', example: 1 })
  @IsInt()
  @Min(0)
  version: number;

  @ApiProperty({ description: 'Reason for rejection' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  reason: string;
}

export class RequestRefundDto {
  @ApiProperty({ description: 'Reason for refund request', example: 'เปลี่ยนใจไม่ไปแล้ว' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  reason: string;
}
