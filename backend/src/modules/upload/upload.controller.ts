import {
  Controller,
    Post,
    UploadedFile,
    UseInterceptors,
    UseGuards,
    Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('upload')
export class UploadController {
  private readonly logger = new Logger(UploadController.name);

  constructor(private readonly uploadService: UploadService) { }

  @Post('tours')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  async uploadTourImage(@UploadedFile() file: Express.Multer.File) {
    this.logger.log(`Received file upload: ${file.originalname}`);
    const fileKey = await this.uploadService.uploadFile(file);

    // Return the key which will be stored in the DB
    // The frontend will resolve this key using getImageUrl utility
    return {
      success: true,
      fileKey: fileKey,
      url: fileKey, // Keep consistent with existing logic if needed
    };
  }
}
