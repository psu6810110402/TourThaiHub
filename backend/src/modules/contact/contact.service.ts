import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { ContactStatus } from '@prisma/client';

@Injectable()
export class ContactService {
  constructor(
    private prisma: PrismaService,
    @InjectQueue('telegram-queue') private readonly telegramQueue: Queue,
  ) {}

  async create(createContactDto: CreateContactDto) {
    const contact = await this.prisma.contactMessage.create({
      data: {
        ...createContactDto,
        status: ContactStatus.PENDING,
      },
    });

    // 📢 Telegram Notification
    this.telegramQueue.add('send-notification', {
      type: 'CONTACT_INQUIRY',
      entityId: contact.id,
      entityType: 'CONTACT',
      data: {
        name: `${contact.firstName} ${contact.lastName}`,
        email: contact.email,
        phone: contact.phone || undefined,
        subject: contact.subject,
        message: contact.message,
      },
      triggerSource: 'API',
    }).catch((err: any) => console.error(`[TELEGRAM] Failed to queue contact notification: ${err.message}`));

    return contact;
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
