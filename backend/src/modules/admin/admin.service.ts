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

    // 2. Fallback to DB Aggregations
    // Revenue from CONFIRMED bookings
    const revenueAggr = await this.prisma.booking.aggregate({
      where: { status: 'CONFIRMED' },
      _sum: { netPrice: true },
    });
    const totalRevenue = revenueAggr._sum.netPrice?.toNumber() || 0;

    // Pending Verifications
    const pendingVerifications = await this.prisma.booking.count({
      where: { paymentStatus: 'PENDING_VERIFICATION' },
    });

    // Active Tours
    const activeTours = await this.prisma.tour.count({
      where: { isActive: true },
    });

    // Available Seats (sum of maxSeats - sum of bookedSeats in future schedules)
    const availableSeatsAggr = await this.prisma.tourSchedule.aggregate({
      where: { startDate: { gt: new Date() }, status: 'AVAILABLE' },
      _sum: { maxSeats: true, bookedSeats: true },
    });
    const totalMax = availableSeatsAggr._sum.maxSeats || 0;
    const totalBooked = availableSeatsAggr._sum.bookedSeats || 0;
    const totalAvailableSeats = totalMax - totalBooked;

    const kpis = {
      totalRevenue,
      pendingVerifications,
      activeTours,
      totalAvailableSeats,
      lastUpdated: new Date().toISOString(),
    };

    // 3. Set Cache (e.g., TTL 15 mins as fallback, but invalidation is event-driven)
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
}
