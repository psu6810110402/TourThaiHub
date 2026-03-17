import { IsNotEmpty, IsOptional, IsString, IsPhoneNumber } from 'class-validator';

export class CompleteProfileDto {
  @IsNotEmpty({ message: 'ชื่อห้ามว่าง' })
  @IsString()
  firstName: string;

  @IsNotEmpty({ message: 'นามสกุลห้ามว่าง' })
  @IsString()
  lastName: string;

  @IsOptional()
  @IsPhoneNumber('TH', { message: 'กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง (ประเทศไทย)' })
  phone?: string;
}
