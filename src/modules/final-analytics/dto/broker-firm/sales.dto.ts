// Sales Performance DTOs for Broker Firms
import { BrokerBidStatus, PlanName } from '@prisma/client';

// Sales Performance
export class SalesPerformance {
  totalSales: number;
  salesValue: number;
  winRate: number;
  avgCommissionEarned: number;
  commissionBreakdown: {
    percentageBased: number;
    fixedAmount: number;
  };
  salesTrend: {
    date: Date;
    count: number;
    value: number;
  }[];
  topPerformingBrokers: {
    brokerId: string;
    name: string;
    salesCount: number;
    salesValue: number;
    winRate: number;
  }[];
}

// Bid Analysis
export class BidAnalysis {
  totalBids: number;
  bidStatusDistribution: Record<BrokerBidStatus, number>;
  avgBidValue: number;
  bidValueDistribution: {
    range: string;
    count: number;
    percentage: number;
  }[];
  winRateByPriceRange: {
    range: string;
    winRate: number;
  }[];
  avgTimeToSale: number;
}

// Boosting ROI
export class BoostingROI {
  totalBoostedProperties: number;
  avgViewsIncrease: number;
  avgInterestIncrease: number;
  conversionRate: number;
  roiByPlan: {
    plan: PlanName;
    propertiesCount: number;
    avgViewsIncrease: number;
    conversionRate: number;
    roi: number;
  }[];
  topPerformingBoostedProperties: {
    propertyId: string;
    name: string;
    viewsIncrease: number;
    interestIncrease: number;
    roi: number;
  }[];
}
