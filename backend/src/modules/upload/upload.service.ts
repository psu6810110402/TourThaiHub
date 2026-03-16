import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, CreateBucketCommand, HeadBucketCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';

@Injectable()
export class UploadService implements OnModuleInit {
  private readonly s3Client: S3Client;
  private readonly logger = new Logger(UploadService.name);
  private readonly bucketName: string;

  constructor(private readonly configService: ConfigService) {
    this.bucketName = this.configService.get('AWS_BUCKET_NAME') || 'tourthaihub-uploads';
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

  async onModuleInit() {
    await this.ensureBucketExists();
  }

  private async ensureBucketExists() {
    let retries = 5;
    while (retries > 0) {
      try {
        await this.s3Client.send(new HeadBucketCommand({ Bucket: this.bucketName }));
        this.logger.log(`Bucket "${this.bucketName}" is ready.`);
        return;
      } catch (error) {
        if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
          this.logger.warn(`Bucket "${this.bucketName}" not found. Creating...`);
          try {
            await this.s3Client.send(new CreateBucketCommand({ Bucket: this.bucketName }));
            this.logger.log(`Bucket "${this.bucketName}" created successfully.`);
            return;
          } catch (createError) {
            this.logger.error(`Could not create bucket: ${createError.message}`, createError.stack);
          }
        } else {
          this.logger.error(`S3 Service check failed (Retries left: ${retries - 1}): ${error.message || error.name || 'Unknown Error'}`);
          if (error.code) this.logger.error(`Error Code: ${error.code}`);
        }
      }
      retries--;
      if (retries > 0) {
        await new Promise(resolve => setTimeout(resolve, 3000)); // Wait 3s before retry
      }
    }
    this.logger.error(`S3 Service is unavailable after multiple retries. Bucket "${this.bucketName}" might not be ready.`);
  }

  async uploadFile(file: Express.Multer.File, folder: string = 'tours'): Promise<string> {
    const isImage = file.mimetype.startsWith('image/');
    let uploadBuffer = file.buffer;
    let contentType = file.mimetype;
    let fileName = file.originalname;

    // Image Optimization: Convert to WebP and resize if it's an image
    if (isImage) {
      try {
        uploadBuffer = await sharp(file.buffer)
          .resize(1920, 1080, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 80 })
          .toBuffer();
        contentType = 'image/webp';
        // Remove original extension and add .webp
        const baseName = file.originalname.substring(0, file.originalname.lastIndexOf('.')) || file.originalname;
        fileName = `${baseName}.webp`;
      } catch (error) {
        this.logger.error(`Sharp optimization failed: ${error.message}. Using original file.`);
      }
    }

    const fileKey = `${folder}/${uuidv4()}-${fileName}`;

    try {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.bucketName,
          Key: fileKey,
          Body: uploadBuffer,
          ContentType: contentType,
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
    try {
      await this.s3Client.send(
        new DeleteObjectCommand({
          Bucket: this.bucketName,
          Key: fileKey,
        }),
      );
      this.logger.log(`File deleted successfully: ${fileKey}`);
    } catch (error) {
      this.logger.error(`Failed to delete file from S3: ${error.message}`, error.stack);
    }
  }

  async getPresignedUrl(fileKey: string, expiresIn: number = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: fileKey,
      });
      return await getSignedUrl(this.s3Client, command, { expiresIn });
    } catch (error) {
      this.logger.error(`Failed to generate presigned URL for ${fileKey}: ${error.message}`, error.stack);
      throw error;
    }
  }

  getPublicUrl(fileKey: string): string {
    if (!fileKey) return '';
    if (fileKey.startsWith('http')) return fileKey;

    const endpoint = this.configService.get('AWS_S3_ENDPOINT');
    if (endpoint && (endpoint.includes('localhost') || endpoint.includes('127.0.0.1'))) {
      // LocalStack/MinIO format: http://localhost:4566/bucket/key
      return `${endpoint.replace(/\/$/, '')}/${this.bucketName}/${fileKey}`;
    }

    // Standard S3 format: https://bucket.s3.region.amazonaws.com/key
    const region = this.configService.get('AWS_REGION') || 'ap-southeast-1';
    return `https://${this.bucketName}.s3.${region}.amazonaws.com/${fileKey}`;
  }

  extractKeyFromUrl(url: string): string {
    if (!url) return '';
    if (!url.startsWith('http')) return url; // Already a key

    try {
      const urlObj = new URL(url);
      let key = decodeURIComponent(urlObj.pathname);
      
      // Remove leading slash
      if (key.startsWith('/')) {
        key = key.substring(1);
      }

      // If it's a path-style URL (e.g. http://localhost:4566/bucket/key), remove bucket name
      if (key.startsWith(`${this.bucketName}/`)) {
        key = key.replace(`${this.bucketName}/`, '');
      }

      return key;
    } catch (e) {
      // Fallback for malformed URLs: take everything after the host
      const parts = url.split('/');
      if (parts.length > 3) {
        return parts.slice(3).join('/');
      }
      return url;
    }
  }
}
