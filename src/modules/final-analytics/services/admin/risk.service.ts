// import { Injectable } from '@nestjs/common';
// import {
//   UserRiskMetrics,
//   ContentQuality,
//   GoalAchievement,
//   EngagementMetrics,
// } from '../../dto/admin/risk.dto';
// import { PrismaService } from '@/helper/prisma.service';

// @Injectable()
// export class RiskAnalyticsService {
//   constructor(private prisma: PrismaService) {}

//   async getUserRiskMetrics(): Promise<UserRiskMetrics> {
//     // Get all users
//     const users = await this.prisma.user.findMany();

//     if (users.length === 0) {
//       return {
//         highRiskUsers: 0,
//         recentSuspiciousActivities: [],
//         statusDistribution: {
//           ACTIVE: 0,
//           INACTIVE: 0,
//           BLOCKED: 0,
//           AVAILABLE: 0,
//           UNAVAILABLE: 0,
//           ON_RIDE: 0,
//         },
//         verificationRate: 0,
//         failedVerificationTrend: [],
//       };
//     }

//     // Calculate status distribution
//     const statusDistribution = users.reduce(
//       (acc, user) => {
//         acc[user.status] = (acc[user.status] || 0) + 1;
//         return acc;
//       },
//       {} as Record<string, number>,
//     );

//     // Get verification data
//     const verifications = await this.prisma.verification.findMany();
//     const verifiedUsers = new Set(verifications.map((v) => v.userId));
//     const verificationRate = (verifiedUsers.size / users.length) * 100;

//     // Failed verification trend (last 30 days)
//     const now = new Date();
//     const thirtyDaysAgo = new Date(
//       now.getFullYear(),
//       now.getMonth(),
//       now.getDate() - 30,
//     );

//     const failedVerifications = await this.prisma.verification.findMany({
//       where: {
//         createdAt: { gte: thirtyDaysAgo },
//         // Assuming failed verifications are those with multiple attempts
//         // In a real system, you'd track this differently
//         id: {
//           in: verifications
//             .filter(
//               (v) =>
//                 verifications.filter((v2) => v2.userId === v.userId).length > 3,
//             )
//             .map((v) => v.id),
//         },
//       },
//     });

//     const failedVerificationTrend = [];
//     for (let i = 29; i >= 0; i--) {
//       const date = new Date(
//         now.getFullYear(),
//         now.getMonth(),
//         now.getDate() - i,
//       );
//       const nextDate = new Date(
//         now.getFullYear(),
//         now.getMonth(),
//         now.getDate() - i + 1,
//       );

//       const count = failedVerifications.filter(
//         (v) => v.createdAt >= date && v.createdAt < nextDate,
//       ).length;

//       failedVerificationTrend.push({ date, count });
//     }

//     // High risk users (simplified example)
//     const highRiskUsers = users.filter(
//       (u) =>
//         u.status === 'BLOCKED' ||
//         (u.createdAt &&
//           u.createdAt > new Date(Date.now() - 24 * 60 * 60 * 1000) &&
//           u.updatedAt &&
//           u.updatedAt < u.createdAt),
//     ).length;

//     // Recent suspicious activities (simplified)
//     const recentSuspiciousActivities = [];
//     const blockedUsers = users.filter((u) => u.status === 'BLOCKED');

//     blockedUsers.forEach((user) => {
//       recentSuspiciousActivities.push({
//         userId: user.id,
//         activityType: 'Account Blocked',
//         timestamp: user.updatedAt,
//         details: `Account blocked due to suspicious activity`,
//       });
//     });

//     return {
//       highRiskUsers,
//       recentSuspiciousActivities,
//       statusDistribution: statusDistribution as Record<
//         | 'ACTIVE'
//         | 'INACTIVE'
//         | 'BLOCKED'
//         | 'AVAILABLE'
//         | 'UNAVAILABLE'
//         | 'ON_RIDE',
//         number
//       >,
//       verificationRate,
//       failedVerificationTrend,
//     };
//   }

//   async getContentQuality(): Promise<ContentQuality> {
//     // Get properties
//     const properties = await this.prisma.property.findMany({
//       include: {
//         files: true,
//         propertyDocuments: true,
//       },
//     });

//     if (properties.length === 0) {
//       return {
//         unverifiedProperties: 0,
//         propertiesWithoutImages: 0,
//         incompleteProfiles: {
//           firms: 0,
//           brokers: 0,
//           customers: 0,
//         },
//         averageProfileCompletion: 0,
//       };
//     }

//     // Unverified properties (simplified)
//     const unverifiedProperties = properties.filter(
//       (p) => !p.propertyDocuments.some((doc) => doc.name === 'Verification'),
//     ).length;

//     // Properties without images
//     const propertiesWithoutImages = properties.filter(
//       (p) => p.files.length === 0 || !p.files.some((f) => f.type === 'IMAGE'),
//     ).length;

//     // Profile completion
//     const [firms, brokers, customers] = await Promise.all([
//       this.prisma.brokerFirm.findMany(),
//       this.prisma.broker.findMany(),
//       this.prisma.customer.findMany(),
//     ]);

//     const calculateCompletion = (profile: any) => {
//       const requiredFields = ['name', 'location', 'phoneNo', 'email'];
//       const filledFields = requiredFields.filter(
//         (field) => profile[field] && profile[field].trim() !== '',
//       ).length;
//       return (filledFields / requiredFields.length) * 100;
//     };

//     const firmCompletions = firms.map((f) => calculateCompletion(f));
//     const brokerCompletions = brokers.map((b) => calculateCompletion(b));
//     const customerCompletions = customers.map((c) => calculateCompletion(c));

//     const averageProfileCompletion =
//       (firmCompletions.reduce((sum, val) => sum + val, 0) +
//         brokerCompletions.reduce((sum, val) => sum + val, 0) +
//         customerCompletions.reduce((sum, val) => sum + val, 0)) /
//       (firms.length + brokers.length + customers.length || 1);

//     return {
//       unverifiedProperties,
//       propertiesWithoutImages,
//       incompleteProfiles: {
//         firms: firms.length - firmCompletions.filter((c) => c >= 80).length,
//         brokers:
//           brokers.length - brokerCompletions.filter((c) => c >= 80).length,
//         customers:
//           customers.length - customerCompletions.filter((c) => c >= 80).length,
//       },
//       averageProfileCompletion,
//     };
//   }

//   async getGoalAchievement(): Promise<GoalAchievement> {
//     // Get all goals
//     const goals = await this.prisma.brokerGoal.findMany({
//       include: {
//         brokerFirm: true,
//       },
//     });

//     if (goals.length === 0) {
//       return {
//         totalGoals: 0,
//         achievementDistribution: {
//           NOT_STARTED: 0,
//           IN_PROGRESS: 0,
//           PARTIALLY_ACHIEVED: 0,
//           ACHIEVED: 0,
//           OVERACHIEVED: 0,
//           FAILED: 0,
//         },
//         avgAchievementRate: 0,
//         topPerformingFirms: [],
//         goalTypeDistribution: {
//           sales: 0,
//           leads: 0,
//           other: 0,
//         },
//       };
//     }

//     // Achievement distribution
//     const achievementDistribution = goals.reduce(
//       (acc, goal) => {
//         acc[goal.status] = (acc[goal.status] || 0) + 1;
//         return acc;
//       },
//       {} as Record<string, number>,
//     );

//     // Calculate achievement rate
//     const achievedGoals = goals.filter(
//       (g) => g.status === 'ACHIEVED' || g.status === 'OVERACHIEVED',
//     ).length;

//     const avgAchievementRate = (achievedGoals / goals.length) * 100;

//     // Top performing firms
//     const firmGoals = {};
//     goals.forEach((goal) => {
//       if (!firmGoals[goal.brokerFirmId]) {
//         firmGoals[goal.brokerFirmId] = {
//           firmId: goal.brokerFirmId,
//           firmName: goal.brokerFirm?.name || 'Unnamed Firm',
//           total: 0,
//           achieved: 0,
//         };
//       }
//       firmGoals[goal.brokerFirmId].total++;
//       if (goal.status === 'ACHIEVED' || goal.status === 'OVERACHIEVED') {
//         firmGoals[goal.brokerFirmId].achieved++;
//       }
//     });

//     const topPerformingFirms = Object.values(firmGoals)
//       .map((firm) => ({
//         ...firm,
//         achievementRate:
//           firm.total > 0 ? (firm.achieved / firm.total) * 100 : 0,
//       }))
//       .sort((a: any, b: any) => b.achievementRate - a.achievementRate)
//       .slice(0, 5) as any[];

//     // Goal type distribution (simplified)
//     const goalTypeDistribution = {
//       sales: goals.filter((g) => g.name.toLowerCase().includes('sale')).length,
//       leads: goals.filter((g) => g.name.toLowerCase().includes('lead')).length,
//       other:
//         goals.length -
//         goals.filter((g) => g.name.toLowerCase().includes('sale')).length -
//         goals.filter((g) => g.name.toLowerCase().includes('lead')).length,
//     };

//     return {
//       totalGoals: goals.length,
//       achievementDistribution: achievementDistribution as Record<
//         | 'NOT_STARTED'
//         | 'IN_PROGRESS'
//         | 'PARTIALLY_ACHIEVED'
//         | 'ACHIEVED'
//         | 'OVERACHIEVED'
//         | 'FAILED',
//         number
//       >,
//       avgAchievementRate,
//       topPerformingFirms,
//       goalTypeDistribution,
//     };
//   }

//   async getEngagementMetrics(): Promise<EngagementMetrics> {
//     const now = new Date();
//     const thirtyDaysAgo = new Date(
//       now.getFullYear(),
//       now.getMonth(),
//       now.getDate() - 30,
//     );

//     // Get notifications
//     const notifications = await this.prisma.notification.findMany({
//       where: { createdAt: { gte: thirtyDaysAgo } },
//     });

//     // Notification open rate
//     const notificationOpenRate =
//       notifications.length > 0
//         ? (notifications.filter((n) => n.read).length / notifications.length) *
//           100
//         : 0;

//     // Chat metrics
//     const [chats, rooms] = await Promise.all([
//       this.prisma.chat.findMany({
//         where: { createdAt: { gte: thirtyDaysAgo } },
//         include: { room: true },
//       }),
//       this.prisma.room.findMany({
//         where: { createdAt: { gte: thirtyDaysAgo } },
//         include: { chat: true },
//       }),
//     ]);

//     // Average response time
//     let totalResponseTime = 0;
//     let responseCount = 0;

//     // This is a simplified calculation - in reality you'd need to track message sequences
//     chats.forEach((chat, index) => {
//       if (index > 0 && chats[index - 1].roomId === chat.roomId) {
//         const timeDiff =
//           chat.createdAt.getTime() - chats[index - 1].createdAt.getTime();
//         if (timeDiff > 0 && timeDiff < 24 * 60 * 60 * 1000) {
//           // Less than 24 hours
//           totalResponseTime += timeDiff;
//           responseCount++;
//         }
//       }
//     });

//     const avgResponseTime =
//       responseCount > 0
//         ? totalResponseTime / responseCount / 1000 // in seconds
//         : 0;

//     // Active chats (chats with activity in last 24 hours)
//     const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
//     const activeChats = chats.filter(
//       (c) => c.createdAt >= twentyFourHoursAgo,
//     ).length;

//     // Chat resolution rate (simplified)
//     const resolvedChats = rooms.filter((r) =>
//       r.chat.some((c) => c.message.toLowerCase().includes('resolved')),
//     ).length;

//     const chatResolutionRate =
//       rooms.length > 0 ? (resolvedChats / rooms.length) * 100 : 0;

//     // Task metrics
//     const tasks = await this.prisma.task.findMany();

//     const completedTasks = tasks.filter((t) => t.status === 'COMPLETED').length;
//     const taskCompletionRate =
//       tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

//     const overdueTasks = tasks.filter(
//       (t) => t.status !== 'COMPLETED' && t.date < now,
//     ).length;

//     return {
//       notificationOpenRate,
//       avgResponseTime,
//       activeChats,
//       chatResolutionRate,
//       taskCompletionRate,
//       overdueTasks,
//     };
//   }
// }
