// import {
//   MRRData,
//   MRRBreakdown,
//   PaymentSuccessRate,
//   ChurnRate,
//   ChurnCohort,
//   ActiveUsers,
//   PropertyMetrics,
//   MarketplaceEfficiency,
//   FeatureAdoption,
//   UserRiskMetrics,
//   ContentQuality,
//   GoalAchievement,
//   EngagementMetrics,
// } from '../dto/admin';

import {
  ChurnCohort,
  ChurnRate,
  MRRBreakdown,
  MRRData,
  PaymentSuccessRate,
} from '../dto/admin/financial.dto';
import {
  ActiveUsers,
  FeatureAdoption,
  MarketplaceEfficiency,
  PropertyMetrics,
} from '../dto/admin/growth.dto';
import {
  ContentQuality,
  EngagementMetrics,
  GoalAchievement,
  UserRiskMetrics,
} from '../dto/admin/risk.dto';

export interface AdminAnalyticsInterface {
  calculateMRR(): Promise<MRRData>;
  getMRRBreakdown(): Promise<MRRBreakdown>;
  getPaymentSuccessRate(): Promise<PaymentSuccessRate>;
  getChurnRate(): Promise<ChurnRate>;
  getChurnCohortAnalysis(): Promise<ChurnCohort[]>;
  getActiveUsers(): Promise<ActiveUsers>;
  getPropertyMetrics(): Promise<PropertyMetrics>;
  getMarketplaceEfficiency(): Promise<MarketplaceEfficiency>;
  getFeatureAdoption(): Promise<FeatureAdoption>;
  getUserRiskMetrics(): Promise<UserRiskMetrics>;
  getContentQuality(): Promise<ContentQuality>;
  getGoalAchievement(): Promise<GoalAchievement>;
  getEngagementMetrics(): Promise<EngagementMetrics>;
}
