import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { ContactStatus } from '@prisma/client';

@Injectable()
export class ContactService {
  constructor(private prisma: PrismaService) {}

  async create(createContactDto: CreateContactDto) {
    return this.prisma.contactMessage.create({
      data: {
        ...createContactDto,
        status: ContactStatus.PENDING,
      },
    });
  }

  async findAll(status?: ContactStatus, subject?: string, startDate?: string, endDate?: string) {
    return this.prisma.contactMessage.findMany({
      where: {
        ...(status && { status }),
        ...(subject && { subject: { contains: subject } }),
        ...((startDate || endDate) && {
          createdAt: {
            ...(startDate && { gte: new Date(startDate) }),
            ...(endDate && { lte: new Date(endDate) }),
          },
        }),
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updateStatus(id: string, status: ContactStatus) {
    return this.prisma.contactMessage.update({
      where: { id },
      data: { status },
    });
  }

  async findOne(id: string) {
    return this.prisma.contactMessage.findUnique({
      where: { id },
    });
  }
}
