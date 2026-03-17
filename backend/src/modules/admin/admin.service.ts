import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Role } from '@prisma/client';
import { RedisService } from '../../shared/redis/redis.service';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) { }

  async updateUserRole(userId: string, newRole: Role) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === 'ADMIN' && newRole === 'CUSTOMER') {
      const adminCount = await this.prisma.user.count({
        where: { role: 'ADMIN', deletedAt: null, isActive: true }
      });
      if (adminCount <= 1) {
        throw new BadRequestException('Cannot demote the last active admin.');
      }
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { role: newRole },
    });

    // Exclude password from the returned object
    const { password, ...result } = updatedUser;
    return result;
  }

  async getUsers(page = 1, limit = 10, search?: string) {
    const skip = (page - 1) * limit;
    const where = search ? {
      OR: [
        { email: { contains: search } },
        { firstName: { contains: search } },
        { lastName: { contains: search } },
      ]
    } : {};

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          isActive: true,
          createdAt: true,
          phone: true,
        }
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async toggleUserStatus(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, isActive: true },
    });
    if (!user) throw new NotFoundException('User not found');

    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive },
      select: { id: true, email: true, isActive: true },
    });
  }

  async getDashboardKPIs() {
    const CACHE_KEY = 'admin:kpis';

    // 1. Check Cache
    const cachedKPIs = await this.redis.get(CACHE_KEY);
    if (cachedKPIs) {
      return JSON.parse(cachedKPIs);
    }

    // 2. Date boundaries
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - 7);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // 3. Revenue aggregations (parallel)
    const [totalRevenueAggr, todayRevenueAggr, weekRevenueAggr, monthRevenueAggr] =
      await Promise.all([
        this.prisma.booking.aggregate({
          where: { status: 'CONFIRMED' },
          _sum: { netPrice: true },
        }),
        this.prisma.booking.aggregate({
          where: { status: 'CONFIRMED', confirmedAt: { gte: todayStart } },
          _sum: { netPrice: true },
        }),
        this.prisma.booking.aggregate({
          where: { status: 'CONFIRMED', confirmedAt: { gte: weekStart } },
          _sum: { netPrice: true },
        }),
        this.prisma.booking.aggregate({
          where: { status: 'CONFIRMED', confirmedAt: { gte: monthStart } },
          _sum: { netPrice: true },
        }),
      ]);

    const totalRevenue = totalRevenueAggr._sum.netPrice?.toNumber() || 0;
    const todayRevenue = todayRevenueAggr._sum.netPrice?.toNumber() || 0;
    const weekRevenue = weekRevenueAggr._sum.netPrice?.toNumber() || 0;
    const monthRevenue = monthRevenueAggr._sum.netPrice?.toNumber() || 0;

    // 4. Booking stats (parallel)
    const [pendingVerifications, activeTours, availableSeatsAggr, todayBookings, totalBookings, paidBookings] =
      await Promise.all([
        this.prisma.booking.count({
          where: { paymentStatus: 'PENDING_VERIFICATION' },
        }),
        this.prisma.tour.count({
          where: { isActive: true },
        }),
        this.prisma.tourSchedule.aggregate({
          where: { startDate: { gt: now }, status: 'AVAILABLE' },
          _sum: { maxSeats: true, bookedSeats: true },
        }),
        this.prisma.booking.count({
          where: { createdAt: { gte: todayStart } },
        }),
        this.prisma.booking.count(),
        this.prisma.booking.count({
          where: { paymentStatus: 'PAID' },
        }),
      ]);

    const totalMax = availableSeatsAggr._sum.maxSeats || 0;
    const totalBooked = availableSeatsAggr._sum.bookedSeats || 0;
    const totalAvailableSeats = totalMax - totalBooked;

    // 5. Conversion Rate
    const conversionRate = totalBookings > 0
      ? Math.round((paidBookings / totalBookings) * 10000) / 100  // 2 d.p.
      : 0;

    const kpis = {
      totalRevenue,
      todayRevenue,
      weekRevenue,
      monthRevenue,
      pendingVerifications,
      activeTours,
      totalAvailableSeats,
      todayBookings,
      conversionRate,
      lastUpdated: new Date().toISOString(),
    };

    // 6. Cache TTL 15 mins
    await this.redis.set(CACHE_KEY, JSON.stringify(kpis), 'EX', 900);

    return kpis;
  }

  async getDemographics() {
    const CACHE_KEY = 'admin:demographics';
    const cached = await this.redis.get(CACHE_KEY);
    if (cached) return JSON.parse(cached);

    // Grouping attendees by gender
    const genders = await this.prisma.bookingAttendee.groupBy({
      by: ['gender'],
      _count: { id: true },
    });

    // Formatting for Recharts
    const formattedData = genders.map(g => ({
      name: g.gender,
      value: g._count.id
    }));

    await this.redis.set(CACHE_KEY, JSON.stringify(formattedData), 'EX', 3600); // 1 hour TTL
    return formattedData;
  }

  async getPromotionFunnel() {
    const CACHE_KEY = 'admin:promotion_funnel';
    const cached = await this.redis.get(CACHE_KEY);
    if (cached) return JSON.parse(cached);

    const events = await this.prisma.promotionEvent.groupBy({
      by: ['eventType'],
      _count: { id: true },
    });

    const formattedData = events.map(e => ({
      name: e.eventType,
      value: e._count.id
    }));

    // In a real app you might want to format this hierarchically 
    // e.g. View -> Apply -> Converted
    await this.redis.set(CACHE_KEY, JSON.stringify(formattedData), 'EX', 3600); // 1 hour TTL
    return formattedData;
  }

  // ── Audit Logs (with PII masking) ──────────────────────────
  async getAuditLogs(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          actor: { select: { id: true, email: true, firstName: true, lastName: true } },
        },
      }),
      this.prisma.auditLog.count(),
    ]);

    // PII Masking: redact sensitive fields in beforeData/afterData
    const sensitiveFields = ['password', 'phone', 'dateOfBirth'];
    const maskPII = (obj: unknown) => {
      if (!obj || typeof obj !== 'object') return obj;
      const masked = { ...(obj as Record<string, unknown>) };
      for (const key of sensitiveFields) {
        if (key in masked) {
          masked[key] = '***REDACTED***';
        }
      }
      return masked;
    };

    const maskedData = data.map(log => ({
      ...log,
      beforeData: maskPII(log.beforeData),
      afterData: maskPII(log.afterData),
      // Mask actor email partially
      actor: log.actor ? {
        ...log.actor,
        email: log.actor.email.replace(/(.{2})(.*)(@.*)/, '$1***$3'),
      } : null,
    }));

    return {
      data: maskedData,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  // ── Schedule Attendee Details (Flattened for Roster) ──────────
  async getScheduleAttendees(scheduleId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [attendees, total] = await Promise.all([
      this.prisma.bookingAttendee.findMany({
        where: {
          booking: {
            scheduleId,
            status: { not: 'CANCELLED' },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          booking: {
            select: {
              id: true,
              bookingCode: true,
              contactName: true,
              contactPhone: true,
              paymentStatus: true,
              netPrice: true,
            },
          },
          allergy: {
            select: { id: true, name: true },
          },
        },
      }),
      this.prisma.bookingAttendee.count({
        where: {
          booking: {
            scheduleId,
            status: { not: 'CANCELLED' },
          },
        },
      }),
    ]);

    // Flatten and serialize Decimals as strings
    const flattenedData = attendees.map((att) => ({
      id: att.id,
      firstName: att.firstName,
      lastName: att.lastName,
      gender: att.gender,
      dateOfBirth: att.dateOfBirth,
      allergy: att.allergy?.name || null,
      bookingId: att.booking.id,
      bookingCode: att.booking.bookingCode,
      contactName: att.booking.contactName,
      contactPhone: att.booking.contactPhone,
      paymentStatus: att.booking.paymentStatus,
      netPrice: att.booking.netPrice?.toString() || '0',
      createdAt: att.createdAt,
    }));

    return {
      data: flattenedData,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  // ── Admin: Update Attendee ──────────────────────────────────
  async updateAttendee(attendeeId: string, data: {
    firstName?: string;
    lastName?: string;
    gender?: string;
    dateOfBirth?: string;
    allergyId?: string | null;
  }) {
    const attendee = await this.prisma.bookingAttendee.findUnique({ where: { id: attendeeId } });
    if (!attendee) throw new NotFoundException('Attendee not found');

    return this.prisma.bookingAttendee.update({
      where: { id: attendeeId },
      data: {
        ...(data.firstName && { firstName: data.firstName }),
        ...(data.lastName && { lastName: data.lastName }),
        ...(data.gender && { gender: data.gender as any }),
        ...(data.dateOfBirth && { dateOfBirth: new Date(data.dateOfBirth) }),
        ...(data.allergyId !== undefined && { allergyId: data.allergyId || null }),
      },
      include: {
        allergy: { select: { id: true, name: true } },
      },
    });
  }

  // ── Allergy Master Data CRUD ────────────────────────────────
  async getAllergies() {
    return this.prisma.allergy.findMany({
      where: { deletedAt: null },
      orderBy: { name: 'asc' },
    });
  }

  async createAllergy(name: string, description?: string) {
    return this.prisma.allergy.create({
      data: { name, description },
    });
  }

  async softDeleteAllergy(id: string) {
    const allergy = await this.prisma.allergy.findUnique({ where: { id } });
    if (!allergy) throw new NotFoundException('Allergy not found');

    // Check if any attendees reference this allergy
    const count = await this.prisma.bookingAttendee.count({ where: { allergyId: id } });
    if (count > 0) {
      // Soft delete only — don't remove the FK reference
      return this.prisma.allergy.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
    }

    // Hard delete if unused
    return this.prisma.allergy.delete({ where: { id } });
  }

  async getNotifications() {
    const limit = 5;
    
    // 1. Get New Bookings
    const bookings = await this.prisma.booking.findMany({
      where: { status: 'PENDING' },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { 
        user: { select: { firstName: true, lastName: true } },
        schedule: { include: { tour: { select: { name: true } } } }
      }
    });

    // 2. Get Pending Payments
    const payments = await this.prisma.booking.findMany({
      where: { paymentStatus: 'PENDING_VERIFICATION' },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { firstName: true, lastName: true } },
      }
    });

    // 3. Get New Contact Messages
    const contacts = await this.prisma.contactMessage.findMany({
      where: { status: 'PENDING' },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    // Consolidate into a unified notification format
    const notifications = [
      ...bookings.map(b => ({
        id: `b-${b.id}`,
        type: 'BOOKING',
        title: `จองใหม่: ${b.bookingCode}`,
        message: `ลูกค้า ${b.user?.firstName || 'ไม่ระบุ'} จองทัวร์ ${b.schedule?.tour?.name || ''} (${b.totalPeople} ท่าน)`,
        time: b.createdAt,
        unread: true,
        entityId: b.id
      })),
      ...payments.map(p => ({
        id: `p-${p.id}`,
        type: 'PAYMENT',
        title: 'แจ้งโอนเงิน',
        message: `รหัสจอง ${p.bookingCode} ส่งหลักฐานการโอนเงินแล้ว กรุณาตรวจสอบ`,
        time: p.createdAt,
        unread: true,
        entityId: p.id
      })),
      ...contacts.map(c => ({
        id: `c-${c.id}`,
        type: 'MESSAGE',
        title: 'ข้อความใหม่',
        message: `${c.firstName} ${c.lastName}: ${c.subject}`,
        time: c.createdAt,
        unread: true,
        entityId: c.id
      }))
    ];

    // Sort by time desc
    notifications.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

    return notifications.slice(0, 15);
  }
}
