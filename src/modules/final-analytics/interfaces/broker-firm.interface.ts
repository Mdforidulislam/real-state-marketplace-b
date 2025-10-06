import {
  DocumentIntelligence,
  PricingIntelligence,
  PropertyPerformance,
} from '../dto/broker-firm/market.dto';
import {
  BrokerPerformance,
  GoalTracking,
  TaskEfficiency,
} from '../dto/broker-firm/performance.dto';
import {
  BidAnalysis,
  BoostingROI,
  SalesPerformance,
} from '../dto/broker-firm/sales.dto';

export interface BrokerFirmAnalyticsInterface {
  getSalesPerformance(firmId: string): Promise<SalesPerformance>;
  getBidAnalysis(firmId: string): Promise<BidAnalysis>;
  getBoostingROI(firmId: string): Promise<BoostingROI>;
  getBrokerPerformance(firmId: string): Promise<BrokerPerformance>;
  getGoalTracking(firmId: string): Promise<GoalTracking>;
  getTaskEfficiency(firmId: string): Promise<TaskEfficiency>;
  getPropertyPerformance(firmId: string): Promise<PropertyPerformance>;
  getPricingIntelligence(firmId: string): Promise<PricingIntelligence>;
  getDocumentIntelligence(firmId: string): Promise<DocumentIntelligence>;
}
