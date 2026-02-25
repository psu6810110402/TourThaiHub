import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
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

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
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
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
