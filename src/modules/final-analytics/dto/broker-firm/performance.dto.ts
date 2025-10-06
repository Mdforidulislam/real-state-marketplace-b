// Performance DTOs for Broker Firms
import { GoalPriority, BrokerGoalStatus, TaskStatus } from '@prisma/client';

// Broker Performance
export class BrokerPerformance {
  totalBrokers: number;
  activeBrokers: number;
  avgSalesPerBroker: number;
  avgCommissionPerBroker: number;
  performanceDistribution: {
    top: number;
    aboveAverage: number;
    average: number;
    belowAverage: number;
  };
  brokerRankings: {
    brokerId: string;
    name: string;
    salesCount: number;
    winRate: number;
    goalAchievementRate: number;
    rating: number;
    rank: number;
  }[];
}

// Goal Tracking
export class GoalTracking {
  totalGoals: number;
  achievementRate: number;
  byPriority: Record<
    GoalPriority,
    {
      total: number;
      achieved: number;
      achievementRate: number;
    }
  >;
  statusDistribution: Record<BrokerGoalStatus, number>;
  trendingGoals: {
    goalName: string;
    currentProgress: number;
    target: number;
    daysRemaining: number;
    onTrack: boolean;
  }[];
  topPerformingBrokers: {
    brokerId: string;
    name: string;
    goalsAchieved: number;
    achievementRate: number;
  }[];
}

// Task Efficiency
export class TaskEfficiency {
  totalTasks: number;
  completionRate: number;
  avgCompletionTime: number;
  overdueTasks: number;
  byStatus: Record<TaskStatus, number>;
  taskTypeDistribution: {
    type: string;
    count: number;
    completionRate: number;
  }[];
  brokerTaskLoad: {
    brokerId: string;
    name: string;
    assigned: number;
    completed: number;
    overdue: number;
    avgCompletionTime: number;
  }[];
}
