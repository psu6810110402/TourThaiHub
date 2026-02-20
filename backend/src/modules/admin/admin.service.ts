import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Role } from '@prisma/client';
import { RedisService } from '../../shared/redis/redis.service';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async updateUserRole(userId: string, newRole: Role) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { role: newRole },
    });

    // Exclude password from the returned object
    const { password, ...result } = updatedUser;
    return result;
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
}
