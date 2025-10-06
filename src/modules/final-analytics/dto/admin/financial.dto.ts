import { PlanName } from '@prisma/client';

// MRR/ARR Data
export class MRRData {
  total: number;
  newMRR: number;
  expansionMRR: number;
  contractionMRR: number;
  churnedMRR: number;
  netNewMRR: number;
  previousMonthMRR: number;
  mrrGrowthRate: number;
}

export class SubscriptionRevenue {
  planName: PlanName;
  count: number;
  revenue: number;
  churnRate: number;
}

export class MRRBreakdown {
  total: number;
  byPlan: SubscriptionRevenue[];
  bySource: {
    brokerFirmSubscriptions: number;
    propertySubscriptions: number;
    propertyBoosting: number;
    commissions: number;
  };
}

// Payment Analytics
export class PaymentSuccessRate {
  totalAttempts: number;
  successful: number;
  failed: number;
  successRate: number;
  failureReasons: Record<string, number>;
  averageProcessingTime: number;
}

// Churn Analysis
export class ChurnRate {
  monthlyChurnRate: number;
  annualChurnRate: number;
  voluntaryChurn: number;
  involuntaryChurn: number;
  churnReasons: Record<string, number>;
}

export class ChurnCohort {
  month: string;
  startingCount: number;
  churnedCount: number;
  retainedCount: number;
  churnRate: number;
  retentionRate: number;
}
