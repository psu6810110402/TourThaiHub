import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTourDto } from './dto/create-tour.dto';

@Injectable()
export class ToursService {
  constructor(private prisma: PrismaService) {}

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

  async findById(id: string) {
    // TODO: Fetch single tour from database
    return null;
  }

  async create(data: CreateTourDto) {
    return this.prisma.tour.create({
      data: {
        ...data,
        images: JSON.stringify(data.images),
        highlights: JSON.stringify(data.highlights),
        included: JSON.stringify(data.included),
        excluded: JSON.stringify(data.excluded),
      },
    });
  }

  // TODO: Task 3 — implement update + soft delete
}
