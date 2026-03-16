import { PrismaClient } from '@prisma/client';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import * as fs from 'fs';
import * as path from 'path';
import 'dotenv/config';

const prisma = new PrismaClient();
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'ap-southeast-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
  endpoint: process.env.AWS_S3_ENDPOINT,
  forcePathStyle: true,
});

const BUCKET_NAME = process.env.AWS_BUCKET_NAME || 'tourthaihub-uploads';
const UPLOADS_DIR = path.join(__dirname, '../uploads');

async function uploadToS3(filePath: string, folder: string): Promise<string> {
  const fileName = path.basename(filePath);
  const fileKey = `${folder}/${fileName}`;
  const fileContent = fs.readFileSync(filePath);

  await s3Client.send(
    new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileKey,
      Body: fileContent,
      ContentType: getMimeType(fileName),
    })
  );

  return fileKey;
}

function getMimeType(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  switch (ext) {
    case '.jpg':
    case '.jpeg': return 'image/jpeg';
    case '.png': return 'image/png';
    case '.webp': return 'image/webp';
    default: return 'application/octet-stream';
  }
}

async function migrate() {
  console.log('🚀 Starting Migration to S3...');

  if (!fs.existsSync(UPLOADS_DIR)) {
    console.log('ℹ️ No local uploads directory found. Nothing to migrate.');
    return;
  }

  // 1. Migrate User Avatars
  const users = await prisma.user.findMany({
    where: {
      AND: [
        { avatar: { not: null } },
        { avatar: { not: { contains: 'http' } } }
      ]
    }
  });

  for (const user of users) {
    const localPath = path.join(UPLOADS_DIR, user.avatar!);
    if (fs.existsSync(localPath)) {
      console.log(`Migrating avatar for user ${user.email}...`);
      const s3Key = await uploadToS3(localPath, 'avatars');
      await prisma.user.update({
        where: { id: user.id },
        data: { avatar: s3Key }
      });
    }
  }

  // 2. Migrate Tour Images
  const tours = await prisma.tour.findMany();
  for (const tour of tours) {
    const images = tour.images as string[];
    const updatedImages: string[] = [];
    let modified = false;

    for (const img of images) {
      if (!img.startsWith('http')) {
        const localPath = path.join(UPLOADS_DIR, img);
        if (fs.existsSync(localPath)) {
          console.log(`Migrating tour image ${img}...`);
          const s3Key = await uploadToS3(localPath, 'tours');
          updatedImages.push(s3Key);
          modified = true;
        } else {
          updatedImages.push(img);
        }
      } else {
        updatedImages.push(img);
      }
    }

    if (modified) {
      await prisma.tour.update({
        where: { id: tour.id },
        data: { images: updatedImages }
      });
    }
  }

  // 3. Migrate Booking Payment Slips
  const bookings = await prisma.booking.findMany({
    where: {
      AND: [
        { paymentSlipKey: { not: null } },
        { paymentSlipKey: { not: { startsWith: 'payments/' } } }
      ]
    }
  });

  for (const booking of bookings) {
    const localPath = path.join(UPLOADS_DIR, booking.paymentSlipKey!);
    if (fs.existsSync(localPath)) {
      console.log(`Migrating payment slip for booking ${booking.bookingCode}...`);
      const s3Key = await uploadToS3(localPath, 'payments');
      await prisma.booking.update({
        where: { id: booking.id },
        data: { paymentSlipKey: s3Key }
      });
    }
  }

  console.log('✅ Migration completed!');
}

migrate()
  .catch(err => console.error('❌ Migration failed:', err))
  .finally(() => prisma.$disconnect());
