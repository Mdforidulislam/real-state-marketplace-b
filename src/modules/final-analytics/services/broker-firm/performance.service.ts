import { Injectable } from '@nestjs/common';
import {
  BrokerPerformance,
  GoalTracking,
  TaskEfficiency,
} from '../../dto/broker-firm/performance.dto';
import { PrismaService } from '@/helper/prisma.service';

@Injectable()
export class PerformanceAnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getBrokerPerformance(firmId: string): Promise<BrokerPerformance> {
    // Get all brokers for this firm
    const brokers = await this.prisma.broker.findMany({
      where: { brokerFirmId: firmId },
      include: {
        propertySales: true,
        bidsWon: true,
        goals: true,
      },
    });

    if (brokers.length === 0) {
      return {
        totalBrokers: 0,
        activeBrokers: 0,
        avgSalesPerBroker: 0,
        avgCommissionPerBroker: 0,
        performanceDistribution: {
          top: 0,
          aboveAverage: 0,
          average: 0,
          belowAverage: 0,
        },
        brokerRankings: [],
      };
    }

    // Calculate basic metrics
    const totalBrokers = brokers.length;
    const activeBrokers = brokers.filter(
      (b) => b.createdAt > new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // Active in last 90 days
    ).length;

    // Calculate sales metrics
    const totalSales = brokers.reduce(
      (sum, b) => sum + b.propertySales.length,
      0,
    );
    const avgSalesPerBroker = totalSales / totalBrokers;

    const totalCommission = brokers.reduce(
      (sum, b) =>
        sum +
        b.propertySales.reduce(
          (commissionSum, sale) => commissionSum + sale.brokerCommissionPrice,
          0,
        ),
      0,
    );
    const avgCommissionPerBroker = totalCommission / totalBrokers;

    // Calculate performance distribution (top 25%, next 25%, next 25%, bottom 25%)
    const brokerPerformanceScores = brokers
      .map((broker) => ({
        broker,
        score: this.calculateBrokerPerformanceScore(broker),
      }))
      .sort((a, b) => b.score - a.score);

    const performanceDistribution = {
      top: Math.ceil(totalBrokers * 0.25),
      aboveAverage: Math.ceil(totalBrokers * 0.25),
      average: Math.ceil(totalBrokers * 0.25),
      belowAverage: totalBrokers - Math.ceil(totalBrokers * 0.75),
    };

    // Create broker rankings
    const brokerRankings = brokerPerformanceScores.map((bp, index) => ({
      brokerId: bp.broker.id,
      name: bp.broker.fullName || 'Unnamed Broker',
      salesCount: bp.broker.propertySales.length,
      salesValue: bp.broker.propertySales.reduce(
        (sum, sale) => sum + sale.price,
        0,
      ),
      winRate:
        bp.broker.bidsWon.length > 0
          ? (bp.broker.propertySales.length / bp.broker.bidsWon.length) * 100
          : 0,
      goalAchievementRate: this.calculateGoalAchievementRate(bp.broker),
      rating: bp.broker.rating || 0,
      rank: index + 1,
    }));

    return {
      totalBrokers,
      activeBrokers,
      avgSalesPerBroker,
      avgCommissionPerBroker,
      performanceDistribution,
      brokerRankings,
    };
  }

  private calculateBrokerPerformanceScore(broker: any): number {
    // Weighted score based on multiple performance metrics
    const salesWeight = 0.4;
    const winRateWeight = 0.3;
    const goalAchievementWeight = 0.2;
    const ratingWeight = 0.1;

    // Sales score (relative to firm average)
    const salesCount = broker.propertySales.length;

    // Win rate score
    const winRate =
      broker.bidsWon.length > 0
        ? broker.propertySales.length / broker.bidsWon.length
        : 0;

    // Goal achievement score
    const goalAchievementRate = this.calculateGoalAchievementRate(broker);

    // Rating score (normalized to 0-1)
    const ratingScore = broker.rating ? broker.rating / 5 : 0;

    // Calculate weighted score
    return (
      salesWeight * Math.min(salesCount / 10, 1) + // Capped at 10 sales
      winRateWeight * winRate +
      goalAchievementWeight * (goalAchievementRate / 100) +
      ratingWeight * ratingScore
    );
  }

  private calculateGoalAchievementRate(broker: any): number {
    if (!broker.goals || broker.goals.length === 0) return 0;

    const achievedGoals = broker.goals.filter(
      (g) => g.status === 'ACHIEVED' || g.status === 'OVERACHIEVED',
    ).length;

    return (achievedGoals / broker.goals.length) * 100;
  }

  async getGoalTracking(firmId: string): Promise<GoalTracking> {
    // Get all goals for this firm
    const goals = await this.prisma.brokerGoal.findMany({
      where: { brokerFirmId: firmId },
      include: {
        broker: true,
      },
    });

    if (goals.length === 0) {
      return {
        totalGoals: 0,
        achievementRate: 0,
        byPriority: {
          LOW: { total: 0, achieved: 0, achievementRate: 0 },
          MEDIUM: { total: 0, achieved: 0, achievementRate: 0 },
          HIGH: { total: 0, achieved: 0, achievementRate: 0 },
        },
        statusDistribution: {
          NOT_STARTED: 0,
          IN_PROGRESS: 0,
          PARTIALLY_ACHIEVED: 0,
          ACHIEVED: 0,
          OVERACHIEVED: 0,
          FAILED: 0,
        },
        trendingGoals: [],
        topPerformingBrokers: [],
      };
    }

    // Calculate achievement rate
    const achievedGoals = goals.filter(
      (g) => g.status === 'ACHIEVED' || g.status === 'OVERACHIEVED',
    ).length;

    const achievementRate = (achievedGoals / goals.length) * 100;

    // Status distribution
    const statusDistribution = goals.reduce(
      (acc, goal) => {
        acc[goal.status] = (acc[goal.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    // Goals by priority
    const byPriority = {
      LOW: this.calculatePriorityMetrics(goals, 'LOW'),
      MEDIUM: this.calculatePriorityMetrics(goals, 'MEDIUM'),
      HIGH: this.calculatePriorityMetrics(goals, 'HIGH'),
    };

    // Trending goals (goals nearing deadline)
    const now = new Date();
    const trendingGoals = goals
      .filter((goal) => goal.endDate > now)
      .map((goal) => {
        const daysRemaining = Math.ceil(
          (goal.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
        );
        const progress =
          goal.unit > 0
            ? Math.min((goal.targetValue / goal.unit) * 100, 100)
            : 0;
        const onTrack =
          progress >=
          100 *
            (1 -
              daysRemaining /
                Math.ceil(
                  (goal.endDate.getTime() - goal.startDate.getTime()) /
                    (1000 * 60 * 60 * 24),
                ));

        return {
          goalName: goal.name,
          currentProgress: progress,
          target: goal.targetValue,
          daysRemaining,
          onTrack,
        };
      })
      .sort((a, b) => a.daysRemaining - b.daysRemaining)
      .slice(0, 5);

    // Top performing brokers by goal achievement
    const brokers = await this.prisma.broker.findMany({
      where: { brokerFirmId: firmId },
      include: {
        goals: true,
      },
    });

    const topPerformingBrokers = brokers
      .map((broker) => ({
        brokerId: broker.id,
        name: broker.fullName || 'Unnamed Broker',
        goalsAchieved: broker.goals.filter(
          (g) => g.status === 'ACHIEVED' || g.status === 'OVERACHIEVED',
        ).length,
        achievementRate:
          broker.goals.length > 0
            ? (broker.goals.filter(
                (g) => g.status === 'ACHIEVED' || g.status === 'OVERACHIEVED',
              ).length /
                broker.goals.length) *
              100
            : 0,
      }))
      .filter((b) => b.goalsAchieved > 0)
      .sort((a, b) => b.achievementRate - a.achievementRate)
      .slice(0, 5);

    return {
      totalGoals: goals.length,
      achievementRate,
      byPriority: byPriority as Record<
        'LOW' | 'MEDIUM' | 'HIGH',
        { total: number; achieved: number; achievementRate: number }
      >,
      statusDistribution: statusDistribution as Record<
        | 'NOT_STARTED'
        | 'IN_PROGRESS'
        | 'PARTIALLY_ACHIEVED'
        | 'ACHIEVED'
        | 'OVERACHIEVED'
        | 'FAILED',
        number
      >,
      trendingGoals,
      topPerformingBrokers,
    };
  }

  private calculatePriorityMetrics(goals: any[], priority: string) {
    const priorityGoals = goals.filter((g) => g.priority === priority);
    const achievedGoals = priorityGoals.filter(
      (g) => g.status === 'ACHIEVED' || g.status === 'OVERACHIEVED',
    ).length;

    return {
      total: priorityGoals.length,
      achieved: achievedGoals,
      achievementRate:
        priorityGoals.length > 0
          ? (achievedGoals / priorityGoals.length) * 100
          : 0,
    };
  }

  async getTaskEfficiency(firmId: string): Promise<TaskEfficiency> {
    // Get all tasks for this firm
    const tasks = await this.prisma.task.findMany({
      where: {
        OR: [{ assignedById: firmId }, { broker: { brokerFirmId: firmId } }],
      },
      include: {
        broker: true,
      },
    });

    if (tasks.length === 0) {
      return {
        totalTasks: 0,
        completionRate: 0,
        avgCompletionTime: 0,
        overdueTasks: 0,
        byStatus: {
          ASSIGNED: 0,
          PROGRESS: 0,
          UPCOMING: 0,
          EXPIRED: 0,
          COMPLETED: 0,
        },
        taskTypeDistribution: [],
        brokerTaskLoad: [],
      };
    }

    // Calculate basic metrics
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'COMPLETED').length;
    const completionRate = (completedTasks / totalTasks) * 100;

    // Calculate average completion time
    let totalCompletionTime = 0;
    let completedCount = 0;

    tasks.forEach((task) => {
      if (task.status === 'COMPLETED' && task.createdAt && task.updatedAt) {
        const completionTime =
          task.updatedAt.getTime() - task.createdAt.getTime();
        totalCompletionTime += completionTime;
        completedCount++;
      }
    });

    const avgCompletionTime =
      completedCount > 0
        ? totalCompletionTime / completedCount / (1000 * 60 * 60) // in hours
        : 0;

    // Overdue tasks (tasks with date in past that aren't completed)
    const now = new Date();
    const overdueTasks = tasks.filter(
      (t) => t.date < now && t.status !== 'COMPLETED',
    ).length;

    // Status distribution
    const byStatus = tasks.reduce(
      (acc, task) => {
        acc[task.status] = (acc[task.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    // Task type distribution
    const taskTypes = {};
    tasks.forEach((task) => {
      taskTypes[task.name] = (taskTypes[task.name] || 0) + 1;
    });

    const taskTypeDistribution = Object.entries(taskTypes)
      .map(([type, count]) => ({
        type,
        count: count as number,
        completionRate:
          (tasks.filter((t) => t.name === type && t.status === 'COMPLETED')
            .length /
            (count as number)) *
          100,
      }))
      .sort((a, b) => b.count - a.count);

    // Broker task load
    const brokers = await this.prisma.broker.findMany({
      where: { brokerFirmId: firmId },
      include: {
        tasks: true,
      },
    });

    const brokerTaskLoad = brokers
      .map((broker) => {
        const assigned = broker.tasks.length;
        const completed = broker.tasks.filter(
          (t) => t.status === 'COMPLETED',
        ).length;
        const overdue = broker.tasks.filter(
          (t) => t.date < now && t.status !== 'COMPLETED',
        ).length;

        let avgCompletionTime = 0;
        let completedCount = 0;

        broker.tasks.forEach((task) => {
          if (task.status === 'COMPLETED' && task.createdAt && task.updatedAt) {
            const completionTime =
              task.updatedAt.getTime() - task.createdAt.getTime();
            avgCompletionTime += completionTime;
            completedCount++;
          }
        });

        avgCompletionTime =
          completedCount > 0
            ? avgCompletionTime / completedCount / (1000 * 60 * 60) // in hours
            : 0;

        return {
          brokerId: broker.id,
          name: broker.fullName || 'Unnamed Broker',
          assigned,
          completed,
          overdue,
          avgCompletionTime,
        };
      })
      .filter((b) => b.assigned > 0)
      .sort((a, b) => b.completed - a.completed);

    return {
      totalTasks,
      completionRate,
      avgCompletionTime,
      overdueTasks,
      byStatus: byStatus as Record<
        'ASSIGNED' | 'PROGRESS' | 'UPCOMING' | 'EXPIRED' | 'COMPLETED',
        number
      >,
      taskTypeDistribution,
      brokerTaskLoad,
    };
  }
}
