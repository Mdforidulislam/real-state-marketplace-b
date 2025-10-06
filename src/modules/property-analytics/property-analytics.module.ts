import { Module } from '@nestjs/common';
import { PropertyAnalyticsService } from './property-analytics.service';
import { PropertyAnalyticsController } from './property-analytics.controller';

import { PrismaHelperService } from '@/utils/is_existance';

@Module({
  controllers: [PropertyAnalyticsController],
  providers: [PropertyAnalyticsService, PrismaHelperService]
})
export class PropertyAnalyticsModule {}
