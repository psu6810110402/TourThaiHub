import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { ToursModule } from './modules/tours/tours.module';
import { AuthModule } from './modules/auth/auth.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { QueuesModule } from './modules/queues/queues.module';
import { UploadModule } from './modules/upload/upload.module';
import { AdminModule } from './modules/admin/admin.module';
import { RedisModule } from './shared/redis/redis.module';
import { SchedulesModule } from './modules/schedules/schedules.module';
import { PromotionsModule } from './modules/promotions/promotions.module';
import { HealthModule } from './modules/health/health.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { WishlistModule } from './modules/wishlist/wishlist.module';
import { UsersModule } from './modules/users/users.module';
import { validateConfig } from './config/configuration';
import { ContactModule } from './modules/contact/contact.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateConfig,
    }),

    // ── S10: Rate Limiting (global default) ──
    ThrottlerModule.forRoot([
      {
        ttl: 60000,  // 1 minute window
        limit: 1000, // Increased limit for development/debugging
      },
    ]),

    PrismaModule,
    ToursModule,
    AuthModule,
    BookingsModule,
    QueuesModule,
    UploadModule,
    AdminModule,
    RedisModule,
    SchedulesModule,
    PromotionsModule,
    HealthModule,
    ReviewsModule,
    WishlistModule,
    UsersModule,
    ContactModule,
  ],
  controllers: [],
  providers: [
    // Apply ThrottlerGuard globally
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule { }
