import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class ToursService {
  constructor(
    private prisma: PrismaService,
    private uploadService: UploadService,
  ) {}

  async findAll() {
    return this.prisma.tour.findMany({
      where: {
        isActive: true,
        deletedAt: null,
      },
      include: {
        schedules: {
            where: {
                deletedAt: null,
                endDate: {
                    gt: new Date()
                }
            },
            orderBy: {
                startDate: 'asc'
            }
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async create(data: CreateTourDto, files: any[]) {
    const uploadedImages = [];
    if (files && files.length > 0) {
      for (const file of files) {
        const key = await this.uploadService.uploadFile(file);
        uploadedImages.push(key);
      }
    }

    return this.prisma.tour.create({
      data: {
        ...data,
        images: JSON.stringify(uploadedImages),
        highlights: JSON.stringify(data.highlights || []),
        included: JSON.stringify(data.included || []),
        excluded: JSON.stringify(data.excluded || []),
      },
    });
  }

  async softDelete(id: string) {
    const tour = await this.prisma.tour.findUnique({ where: { id } });
    if (!tour) throw new NotFoundException('Tour not found');

    return this.prisma.tour.update({
      where: { id },
      data: {
        isActive: false,
        deletedAt: new Date(),
      }
    });
  }
}
