import { status, BrokerGoalStatus } from '@prisma/client';

// User Risk Monitoring
export class UserRiskMetrics {
  highRiskUsers: number;
  recentSuspiciousActivities: {
    userId: string;
    activityType: string;
    timestamp: Date;
    details: string;
  }[];
  statusDistribution: Record<status, number>;
  verificationRate: number;
  failedVerificationTrend: {
    date: Date;
    count: number;
  }[];
}

// Content Quality
export class ContentQuality {
  unverifiedProperties: number;
  propertiesWithoutImages: number;
  incompleteProfiles: {
    firms: number;
    brokers: number;
    customers: number;
  };
  averageProfileCompletion: number;
}

// Goal Achievement
export class GoalAchievement {
  totalGoals: number;
  achievementDistribution: Record<BrokerGoalStatus, number>;
  avgAchievementRate: number;
  topPerformingFirms: {
    firmId: string;
    firmName: string;
    achievementRate: number;
  }[];
  goalTypeDistribution: {
    sales: number;
    leads: number;
    other: number;
  };
}

// Engagement Metrics
export class EngagementMetrics {
  notificationOpenRate: number;
  avgResponseTime: number;
  activeChats: number;
  chatResolutionRate: number;
  taskCompletionRate: number;
  overdueTasks: number;
}
