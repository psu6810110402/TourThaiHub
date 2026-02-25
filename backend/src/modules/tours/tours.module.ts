import { Module } from '@nestjs/common';
import { ToursController } from './tours.controller';
import { ToursService } from './tours.service';
import { UploadModule } from '../upload/upload.module';
import { RedisModule } from '../../shared/redis/redis.module';

@Module({
  imports: [UploadModule, RedisModule],
  controllers: [ToursController],
  providers: [ToursService],
})
export class ToursModule {}
