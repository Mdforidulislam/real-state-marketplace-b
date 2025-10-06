import { Module } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { FileService } from '@/helper/file.service';
import { PrismaHelperService } from '@/utils/is_existance';

@Module({
  controllers: [AnalyticsController],
  providers: [AnalyticsService, FileService, PrismaHelperService],
})
export class AnalyticsModule {}
