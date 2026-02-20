import { IsInt, IsEnum, Min, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum RejectReason {
  DUPLICATE_PAYMENT = 'DUPLICATE_PAYMENT',
  FRAUD_SUSPECTED = 'FRAUD_SUSPECTED',
  INVALID_SLIP = 'INVALID_SLIP',
  OTHER = 'OTHER',
}

export class RejectBookingDto {
  @ApiProperty({ description: 'Optimistic locking version', example: 1 })
  @IsInt()
  @Min(0)
  version: number;

  @ApiProperty({ enum: RejectReason, description: 'Reason for rejection' })
  @IsEnum(RejectReason)
  @IsNotEmpty()
  reason: RejectReason;
}
