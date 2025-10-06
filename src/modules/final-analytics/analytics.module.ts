import { Module } from '@nestjs/common';

import { BrokerFirmAnalyticsController } from './controllers/broker-firm.controller';
import { BrokerFirmAnalyticsService } from './services/broker-firm/analytics.service';
import { MarketAnalyticsService } from './services/broker-firm/market.service';
import { PerformanceAnalyticsService } from './services/broker-firm/performance.service';
import { SalesAnalyticsService } from './services/broker-firm/sales.service';

@Module({
  controllers: [BrokerFirmAnalyticsController],
  providers: [
    // FinancialAnalyticsService,
    // GrowthAnalyticsService,
    // RiskAnalyticsService,
    BrokerFirmAnalyticsService,
    SalesAnalyticsService,
    PerformanceAnalyticsService,
    MarketAnalyticsService,
  ],
  exports: [BrokerFirmAnalyticsService],
})
export class FinalAnalyticModule {}
