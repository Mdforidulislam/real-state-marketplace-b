import { Injectable } from '@nestjs/common';
import { SalesAnalyticsService } from './sales.service';
import { PerformanceAnalyticsService } from './performance.service';
import { MarketAnalyticsService } from './market.service';
import {
  BidAnalysis,
  BoostingROI,
  SalesPerformance,
} from '../../dto/broker-firm/sales.dto';
import {
  BrokerPerformance,
  GoalTracking,
  TaskEfficiency,
} from '../../dto/broker-firm/performance.dto';
import {
  DocumentIntelligence,
  PricingIntelligence,
  PropertyPerformance,
} from '../../dto/broker-firm/market.dto';

@Injectable()
export class BrokerFirmAnalyticsService {
  constructor(
    private salesService: SalesAnalyticsService,
    private performanceService: PerformanceAnalyticsService,
    private marketService: MarketAnalyticsService,
  ) {}

  async getSalesPerformance(firmId: string): Promise<SalesPerformance> {
    return this.salesService.getSalesPerformance(firmId);
  }

  async getBidAnalysis(firmId: string): Promise<BidAnalysis> {
    return this.salesService.getBidAnalysis(firmId);
  }

  async getBoostingROI(firmId: string): Promise<BoostingROI> {
    return this.salesService.getBoostingROI(firmId);
  }

  async getBrokerPerformance(firmId: string): Promise<BrokerPerformance> {
    return this.performanceService.getBrokerPerformance(firmId);
  }

  async getGoalTracking(firmId: string): Promise<GoalTracking> {
    return this.performanceService.getGoalTracking(firmId);
  }

  async getTaskEfficiency(firmId: string): Promise<TaskEfficiency> {
    return this.performanceService.getTaskEfficiency(firmId);
  }

  async getPropertyPerformance(firmId: string): Promise<PropertyPerformance> {
    return this.marketService.getPropertyPerformance(firmId);
  }

  async getPricingIntelligence(firmId: string): Promise<PricingIntelligence> {
    return this.marketService.getPricingIntelligence(firmId);
  }

  async getDocumentIntelligence(firmId: string): Promise<DocumentIntelligence> {
    return this.marketService.getDocumentIntelligence(firmId);
  }
}
