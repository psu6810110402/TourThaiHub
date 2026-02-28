import { Injectable, Logger } from '@nestjs/common';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UploadService {
  private readonly s3Client: S3Client;
  private readonly logger = new Logger(UploadService.name);
  private readonly bucketName = process.env.AWS_BUCKET_NAME || 'tourthaihub-bucket';

  constructor(private readonly configService: ConfigService) {
    this.s3Client = new S3Client({
      region: this.configService.get('AWS_REGION') || 'us-east-1',
      endpoint: this.configService.get('AWS_S3_ENDPOINT') || 'http://localhost:4566',
      forcePathStyle: true, // Critical for LocalStack and MinIO
      credentials: {
        accessKeyId: this.configService.get('AWS_ACCESS_KEY_ID') || 'test',
        secretAccessKey: this.configService.get('AWS_SECRET_ACCESS_KEY') || 'test',
      },
    });
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    const fileKey = `slips/${uuidv4()}-${file.originalname}`;

    try {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.bucketName,
          Key: fileKey,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );
      this.logger.log(`File uploaded successfully: ${fileKey}`);
      return fileKey;
    } catch (error) {
      this.logger.error(`Failed to upload file to S3: ${error.message}`, error.stack);
      throw error;
    }
  }

  async deleteFile(fileKey: string): Promise<void> {
    // Implement delete logic if needed for rollback
    // For now, we focus on upload
  }

  async getPresignedUrl(fileKey: string, expiresIn: number = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: fileKey,
      });
      // URL expires in 1 hour by default
      return await getSignedUrl(this.s3Client, command, { expiresIn });
    } catch (error) {
       this.logger.error(`Failed to generate presigned URL for ${fileKey}: ${error.message}`, error.stack);
       throw error;
    }
  }
}
