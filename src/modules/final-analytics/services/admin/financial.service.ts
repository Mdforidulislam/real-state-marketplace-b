// import { Injectable } from '@nestjs/common';
// import { PrismaService } from '@/helper/prisma.service';
// import {
//   MRRData,
//   MRRBreakdown,
//   PaymentSuccessRate,
//   ChurnRate,
//   ChurnCohort,
// } from '../../dto/admin/financial.dto';
// import {  PlanName } from '@prisma/client';

// @Injectable()
// export class FinancialAnalyticsService {
//   constructor(private prisma: PrismaService) {}

//   async calculateMRR(): Promise<MRRData> {
//     // Get current month and previous month dates
//     const now = new Date();
//     const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
//     const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

//     // Calculate MRR components
//     const [totalMRR, newMRR, churnedMRR, previousMonthMRR] = await Promise.all([
//       this.calculateTotalMRR(currentMonth),
//       this.calculateNewMRR(currentMonth),
//       this.calculateChurnedMRR(currentMonth),
//       this.calculateTotalMRR(previousMonth),
//     ]);

//     return {
//       total: totalMRR,
//       newMRR,
//       // Expansion and contraction MRR cannot be accurately calculated without history tables
//       expansionMRR: 0,
//       contractionMRR: 0,
//       churnedMRR,
//       netNewMRR: newMRR - churnedMRR,
//       previousMonthMRR,
//       mrrGrowthRate:
//         previousMonthMRR > 0
//           ? ((totalMRR - previousMonthMRR) / previousMonthMRR) * 100
//           : 0,
//     };
//   }

//   private async calculateTotalMRR(month: Date): Promise<number> {
//     // Calculate MRR from active subscriptions
//     const [brokerFirmSubs, propertySubs, boostingSubs] = await Promise.all([
//       this.prisma.brokerFirmSubscription.findMany({
//         where: {
//           subscriptionStatus: 'ACTIVE',
//           createdAt: { lte: month },
//         },
//         include: {
//           brokerFirmSubscriptionPlan: true,
//         },
//       }),
//       this.prisma.propertySubscription.findMany({
//         where: {
//           subscriptionStatus: 'ACTIVE',
//           createdAt: { lte: month },
//         },
//         include: {
//           propertySubscriptionPlan: {
//             include: {
//               prices: true,
//             },
//           },
//         },
//       }),
//       this.prisma.propertyBoosting.findMany({
//         where: {
//           status: 'ACTIVE',
//           startDate: { lte: month },
//           endDate: { gte: month },
//         },
//         include: {
//           propertyBoostingPlan: true,
//         },
//       }),
//     ]);

//     // Calculate total MRR
//     let totalMRR = 0;

//     // Broker firm subscriptions
//     totalMRR += brokerFirmSubs.reduce(
//       (sum, sub) => sum + sub.brokerFirmSubscriptionPlan.price,
//       0,
//     );

//     // Property subscriptions
//     totalMRR += propertySubs.reduce((sum, sub) => {
//       const avgPrice =
//         sub.propertySubscriptionPlan.prices.reduce(
//           (pSum, p) => pSum + p.price,
//           0,
//         ) / sub.propertySubscriptionPlan.prices.length;
//       return sum + avgPrice;
//     }, 0);

//     // Boosting subscriptions (pro-rated for the month)
//     const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
//     const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 1);
//     const monthDays =
//       (monthEnd.getTime() - monthStart.getTime()) / (1000 * 60 * 60 * 24);

//     totalMRR += boostingSubs.reduce((sum, sub) => {
//       const activeDays =
//         Math.min(sub.endDate.getTime(), monthEnd.getTime()) -
//         Math.max(sub.startDate.getTime(), monthStart.getTime());

//       const dailyRate =
//         sub.propertyBoostingPlan.price /
//         sub.propertyBoostingPlan.durationInDays;
//       return sum + dailyRate * (activeDays / (1000 * 60 * 60 * 24));
//     }, 0);

//     return totalMRR;
//   }

//   private async calculateNewMRR(month: Date): Promise<number> {
//     // Get new subscriptions in the current month
//     const [brokerSubs, propertySubs] = await Promise.all([
//       this.prisma.brokerFirmSubscription.findMany({
//         where: {
//           subscriptionStatus: 'ACTIVE',
//           createdAt: {
//             gte: month,
//             lt: new Date(month.getFullYear(), month.getMonth() + 1, 1),
//           },
//         },
//         include: { brokerFirmSubscriptionPlan: true },
//       }),
//       this.prisma.propertySubscription.findMany({
//         where: {
//           subscriptionStatus: 'ACTIVE',
//           createdAt: {
//             gte: month,
//             lt: new Date(month.getFullYear(), month.getMonth() + 1, 1),
//           },
//         },
//         include: {
//           propertySubscriptionPlan: { include: { prices: true } },
//         },
//       }),
//     ]);

//     // Calculate new MRR
//     let newMRR = 0;

//     // Broker firm subscriptions
//     newMRR += brokerSubs.reduce(
//       (sum, sub) => sum + sub.brokerFirmSubscriptionPlan.price,
//       0,
//     );

//     // Property subscriptions
//     newMRR += propertySubs.reduce((sum, sub) => {
//       const avgPrice =
//         sub.propertySubscriptionPlan.prices.reduce(
//           (pSum, p) => pSum + p.price,
//           0,
//         ) / sub.propertySubscriptionPlan.prices.length;
//       return sum + avgPrice;
//     }, 0);

//     return newMRR;
//   }

//   private async calculateChurnedMRR(month: Date): Promise<number> {
//     // Churned MRR comes from canceled subscriptions in the month
//     const nextMonth = new Date(month.getFullYear(), month.getMonth() + 1, 1);

//     const [churnedBrokerSubs, churnedPropertySubs] = await Promise.all([
//       this.prisma.brokerFirmSubscription.findMany({
//         where: {
//           OR: [
//             {
//               subscriptionStatus: 'CANCELED',
//               updatedAt: {
//                 gte: month,
//                 lt: nextMonth,
//               },
//             },
//             {
//               expiresAt: {
//                 gte: month,
//                 lt: nextMonth,
//               },
//               subscriptionStatus: 'EXPIRED',
//             },
//           ],
//         },
//         include: { brokerFirmSubscriptionPlan: true },
//       }),
//       this.prisma.propertySubscription.findMany({
//         where: {
//           OR: [
//             {
//               subscriptionStatus: 'CANCELED',
//               updatedAt: {
//                 gte: month,
//                 lt: nextMonth,
//               },
//             },
//             {
//               expiresAt: {
//                 gte: month,
//                 lt: nextMonth,
//               },
//               subscriptionStatus: 'EXPIRED',
//             },
//           ],
//         },
//         include: {
//           propertySubscriptionPlan: { include: { prices: true } },
//         },
//       }),
//     ]);

//     // Calculate churned MRR
//     let churnedMRR = 0;

//     // Broker firm churn
//     churnedMRR += churnedBrokerSubs.reduce(
//       (sum, sub) => sum + sub.brokerFirmSubscriptionPlan.price,
//       0,
//     );

//     // Property subscription churn
//     churnedMRR += churnedPropertySubs.reduce((sum, sub) => {
//       const avgPrice =
//         sub.propertySubscriptionPlan.prices.reduce(
//           (pSum, p) => pSum + p.price,
//           0,
//         ) / sub.propertySubscriptionPlan.prices.length;
//       return sum + avgPrice;
//     }, 0);

//     return churnedMRR;
//   }

//   async getMRRBreakdown(): Promise<MRRBreakdown> {
//     const now = new Date();
//     const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

//     // Get all active subscriptions
//     const [brokerFirmSubs, propertySubs, boostingSubs, commissions] =
//       await Promise.all([
//         this.prisma.brokerFirmSubscription.findMany({
//           where: { subscriptionStatus: 'ACTIVE' },
//           include: { brokerFirmSubscriptionPlan: true },
//         }),
//         this.prisma.propertySubscription.findMany({
//           where: { subscriptionStatus: 'ACTIVE' },
//           include: {
//             propertySubscriptionPlan: { include: { prices: true } },
//           },
//         }),
//         this.prisma.propertyBoosting.findMany({
//           where: {
//             status: 'ACTIVE',
//             startDate: { lte: currentMonth },
//             endDate: { gte: currentMonth },
//           },
//           include: { propertyBoostingPlan: true },
//         }),
//         this.prisma.propertySale.aggregate({
//           _sum: { brokerCommissionPrice: true },
//         }),
//       ]);

//     // Calculate MRR by plan for broker firms
//     const brokerPlanMap = new Map<
//       PlanName,
//       { count: number; revenue: number }
//     >();
//     brokerFirmSubs.forEach((sub) => {
//       const planName = sub.brokerFirmSubscriptionPlan.planName;
//       if (!brokerPlanMap.has(planName)) {
//         brokerPlanMap.set(planName, { count: 0, revenue: 0 });
//       }
//       const planData = brokerPlanMap.get(planName);
//       planData.count++;
//       planData.revenue += sub.brokerFirmSubscriptionPlan.price;
//     });

//     // Calculate MRR by plan for properties
//     const propertyPlanMap = new Map<
//       PlanName,
//       { count: number; revenue: number }
//     >();
//     propertySubs.forEach((sub) => {
//       const planName = sub.propertySubscriptionPlan.planName;
//       if (!propertyPlanMap.has(planName)) {
//         propertyPlanMap.set(planName, { count: 0, revenue: 0 });
//       }
//       const planData = propertyPlanMap.get(planName);
//       planData.count++;
//       const avgPrice =
//         sub.propertySubscriptionPlan.prices.reduce(
//           (sum, p) => sum + p.price,
//           0,
//         ) / sub.propertySubscriptionPlan.prices.length;
//       planData.revenue += avgPrice;
//     });

//     // Calculate boosting revenue (pro-rated for current month)
//     const monthStart = new Date(
//       currentMonth.getFullYear(),
//       currentMonth.getMonth(),
//       1,
//     );
//     const monthEnd = new Date(
//       currentMonth.getFullYear(),
//       currentMonth.getMonth() + 1,
//       1,
//     );
//     const monthDays =
//       (monthEnd.getTime() - monthStart.getTime()) / (1000 * 60 * 60 * 24);

//     const boostingRevenue = boostingSubs.reduce((sum, sub) => {
//       const activeDays =
//         Math.min(sub.endDate.getTime(), monthEnd.getTime()) -
//         Math.max(sub.startDate.getTime(), monthStart.getTime());

//       const dailyRate =
//         sub.propertyBoostingPlan.price /
//         sub.propertyBoostingPlan.durationInDays;
//       return sum + dailyRate * (activeDays / (1000 * 60 * 60 * 24));
//     }, 0);

//     // Calculate commission revenue
//     const commissionRevenue = commissions._sum.brokerCommissionPrice || 0;

//     // Combine all revenue sources
//     const total =
//       Array.from(brokerPlanMap.values()).reduce(
//         (sum, p) => sum + p.revenue,
//         0,
//       ) +
//       Array.from(propertyPlanMap.values()).reduce(
//         (sum, p) => sum + p.revenue,
//         0,
//       ) +
//       boostingRevenue +
//       commissionRevenue;

//     // Format broker plan data
//     const brokerPlanData = Array.from(brokerPlanMap.entries()).map(
//       ([planName, data]) => ({
//         planName,
//         count: data.count,
//         revenue: data.revenue,
//         churnRate: await this.calculateChurnRateForPlan(
//           'BROKER_FIRM',
//           planName,
//         ),
//       }),
//     );

//     // Format property plan data
//     const propertyPlanData = Array.from(propertyPlanMap.entries()).map(
//      async ([planName, data]) => ({
//         planName,
//         count: data.count,
//         revenue: data.revenue,
//         churnRate: await this.calculateChurnRateForPlan('PROPERTY', planName),
//       }),
//     );

//     return {
//       total,
//       byPlan: [...brokerPlanData, ...propertyPlanData],
//       bySource: {
//         brokerFirmSubscriptions: Array.from(brokerPlanMap.values()).reduce(
//           (sum, p) => sum + p.revenue,
//           0,
//         ),
//         propertySubscriptions: Array.from(propertyPlanMap.values()).reduce(
//           (sum, p) => sum + p.revenue,
//           0,
//         ),
//         propertyBoosting: boostingRevenue,
//         commissions: commissionRevenue,
//       },
//     };
//   }

//   private async calculateChurnRateForPlan(
//     planType: 'BROKER_FIRM' | 'PROPERTY',
//     planName: PlanName,
//   ): Promise<number> {
//     const now = new Date();
//     const thirtyDaysAgo = new Date(
//       now.getFullYear(),
//       now.getMonth(),
//       now.getDate() - 30,
//     );

//     // Get active subscriptions 30 days ago
//     let activeSubs30DaysAgo = 0;
//     let churnedSubs = 0;

//     if (planType === 'BROKER_FIRM') {
//       activeSubs30DaysAgo = await this.prisma.brokerFirmSubscription.count({
//         where: {
//           brokerFirmSubscriptionPlan: {
//             planName: planName,
//           },
//           createdAt: { lte: thirtyDaysAgo },
//           OR: [
//             { expiresAt: { gt: thirtyDaysAgo } },
//             { subscriptionStatus: 'ACTIVE' },
//           ],
//         },
//       });

//       churnedSubs = await this.prisma.brokerFirmSubscription.count({
//         where: {
//           brokerFirmSubscriptionPlan: {
//             planName: planName,
//           },
//           OR: [
//             {
//               subscriptionStatus: 'CANCELED',
//               updatedAt: { gte: thirtyDaysAgo },
//             },
//             {
//               expiresAt: { gte: thirtyDaysAgo, lt: now },
//               subscriptionStatus: 'EXPIRED',
//             },
//           ],
//         },
//       });
//     } else {
//       activeSubs30DaysAgo = await this.prisma.propertySubscription.count({
//         where: {
//           propertySubscriptionPlan: {
//             planName: planName,
//           },
//           createdAt: { lte: thirtyDaysAgo },
//           OR: [
//             { expiresAt: { gt: thirtyDaysAgo } },
//             { subscriptionStatus: 'ACTIVE' },
//           ],
//         },
//       });

//       churnedSubs = await this.prisma.propertySubscription.count({
//         where: {
//           propertySubscriptionPlan: {
//             planName: planName,
//           },
//           OR: [
//             {
//               subscriptionStatus: 'CANCELED',
//               updatedAt: { gte: thirtyDaysAgo },
//             },
//             {
//               expiresAt: { gte: thirtyDaysAgo, lt: now },
//               subscriptionStatus: 'EXPIRED',
//             },
//           ],
//         },
//       });
//     }

//     return activeSubs30DaysAgo > 0
//       ? (churnedSubs / activeSubs30DaysAgo) * 100
//       : 0;
//   }

//   async getPaymentSuccessRate(): Promise<PaymentSuccessRate> {
//     const now = new Date();
//     const thirtyDaysAgo = new Date(
//       now.getFullYear(),
//       now.getMonth(),
//       now.getDate() - 30,
//     );

//     // Get all payment attempts in the last 30 days
//     const payments = await this.prisma.payment.findMany({
//       where: {
//         paymentDate: { gte: thirtyDaysAgo },
//       },
//     });

//     if (payments.length === 0) {
//       return {
//         totalAttempts: 0,
//         successful: 0,
//         failed: 0,
//         successRate: 0,
//         failureReasons: {},
//         averageProcessingTime: 0,
//       };
//     }

//     // Calculate success rate
//     const successful = payments.filter(
//       (p) =>
//         p.paymentStatus === 'SUCCEEDED' ||
//         p.paymentStatus === 'REQUIRES_CAPTURE',
//     ).length;

//     const failed = payments.filter(
//       (p) => p.paymentStatus === 'FAILED' || p.paymentStatus === 'CANCELED',
//     ).length;

//     // Calculate failure reasons
//     const failureReasons = payments
//       .filter((p) => p.paymentStatus === 'FAILED')
//       .reduce(
//         (acc, p) => {
//           let reason = 'unknown';
//           try {
//             const data = p.data ? JSON.parse(p.data) : null;
//             reason = data?.error?.code || data?.error?.message || 'unknown';
//           } catch (e) {
//             reason = 'parsing_error';
//           }
//           acc[reason] = (acc[reason] || 0) + 1;
//           return acc;
//         },
//         {} as Record<string, number>,
//       );

//     // Calculate average processing time
//     const totalProcessingTime = payments.reduce((sum, p) => {
//       if (p.createdAt && p.updatedAt) {
//         return sum + (p.updatedAt.getTime() - p.createdAt.getTime());
//       }
//       return sum;
//     }, 0);

//     const averageProcessingTime = totalProcessingTime / payments.length / 1000; // in seconds

//     return {
//       totalAttempts: payments.length,
//       successful,
//       failed,
//       successRate: (successful / payments.length) * 100,
//       failureReasons,
//       averageProcessingTime,
//     };
//   }

//   async getChurnRate(): Promise<ChurnRate> {
//     const now = new Date();
//     const thirtyDaysAgo = new Date(
//       now.getFullYear(),
//       now.getMonth(),
//       now.getDate() - 30,
//     );

//     // Get active firms 30 days ago
//     const activeFirms30DaysAgo = await this.prisma.brokerFirm.count({
//       where: {
//         createdAt: { lte: thirtyDaysAgo },
//         brokerFirmSubscription: {
//           is: {
//             subscriptionStatus: 'ACTIVE',
//           },
//         },
//       },
//     });

//     // Get firms that churned in the last 30 days
//     const churnedFirms = await this.prisma.brokerFirm.count({
//       where: {
//         OR: [
//           {
//             brokerFirmSubscription: {
//               is: {
//                 subscriptionStatus: 'CANCELED',
//                 updatedAt: { gte: thirtyDaysAgo },
//               },
//             },
//           },
//           {
//             brokerFirmSubscription: {
//               is: {
//                 expiresAt: { gte: thirtyDaysAgo, lt: now },
//                 subscriptionStatus: 'EXPIRED',
//               },
//             },
//           },
//         ],
//       },
//     });

//     // Get voluntary vs involuntary churn
//     const [voluntaryChurn, involuntaryChurn] = await Promise.all([
//       this.prisma.brokerFirm.count({
//         where: {
//           brokerFirmSubscription: {
//             is: {
//               cancelRequest: true,
//               updatedAt: { gte: thirtyDaysAgo },
//             },
//           },
//         },
//       }),
//       this.prisma.brokerFirm.count({
//         where: {
//           brokerFirmSubscription: {
//             is: {
//               cancelRequest: false,
//               updatedAt: { gte: thirtyDaysAgo },
//             },
//           },
//         },
//       }),
//     ]);

//     // Calculate churn rate
//     const monthlyChurnRate =
//       activeFirms30DaysAgo > 0
//         ? (churnedFirms / activeFirms30DaysAgo) * 100
//         : 0;

//     // Calculate annual churn rate (compounded monthly)
//     const annualChurnRate =
//       100 * (1 - Math.pow(1 - monthlyChurnRate / 100, 12));

//     // Get churn reasons (from payment failures and cancel requests)
//     const [paymentFailures, cancelRequests] = await Promise.all([
//       this.prisma.payment.count({
//         where: {
//           paymentStatus: 'FAILED',
//           paymentDate: { gte: thirtyDaysAgo },
//         },
//       }),
//       this.prisma.brokerFirm.count({
//         where: {
//           brokerFirmSubscription: {
//             is: {
//               cancelRequest: true,
//               updatedAt: { gte: thirtyDaysAgo },
//             },
//           },
//         },
//       }),
//     ]);

//     const totalChurn = churnedFirms;
//     const churnReasons = {
//       'Payment Failure':
//         totalChurn > 0 ? Math.round((paymentFailures / totalChurn) * 100) : 0,
//       'Voluntary Cancellation':
//         totalChurn > 0 ? Math.round((cancelRequests / totalChurn) * 100) : 0,
//       'Service Issues':
//         totalChurn > 0 ? Math.round((involuntaryChurn / totalChurn) * 100) : 0,
//       Other:
//         totalChurn > 0
//           ? 100 -
//             Math.round(
//               ((paymentFailures + cancelRequests + involuntaryChurn) /
//                 totalChurn) *
//                 100,
//             )
//           : 0,
//     };

//     return {
//       monthlyChurnRate,
//       annualChurnRate,
//       voluntaryChurn,
//       involuntaryChurn,
//       churnReasons,
//     };
//   }

//   async getChurnCohortAnalysis(): Promise<ChurnCohort[]> {
//     const cohorts = [];

//     // Get cohorts for the last 12 months
//     for (let i = 11; i >= 0; i--) {
//       const cohortMonth = new Date(
//         new Date().getFullYear(),
//         new Date().getMonth() - i,
//         1,
//       );
//       const nextMonth = new Date(
//         cohortMonth.getFullYear(),
//         cohortMonth.getMonth() + 1,
//         1,
//       );

//       // Get firms that started in this cohort
//       const startingFirms = await this.prisma.brokerFirm.count({
//         where: {
//           brokerFirmSubscription: {
//             is: {
//               createdAt: {
//                 gte: cohortMonth,
//                 lt: nextMonth,
//               },
//             },
//           },
//         },
//       });

//       if (startingFirms === 0) continue;

//       // Get firms still active from this cohort
//       const activeFirms = await this.prisma.brokerFirm.count({
//         where: {
//           brokerFirmSubscription: {
//             is: {
//               createdAt: {
//                 gte: cohortMonth,
//                 lt: nextMonth,
//               },
//               subscriptionStatus: 'ACTIVE',
//             },
//           },
//         },
//       });

//       const churnedFirms = startingFirms - activeFirms;
//       const churnRate = (churnedFirms / startingFirms) * 100;
//       const retentionRate = 100 - churnRate;

//       cohorts.push({
//         month: cohortMonth.toISOString().slice(0, 7), // YYYY-MM
//         startingCount: startingFirms,
//         churnedCount: churnedFirms,
//         retainedCount: activeFirms,
//         churnRate,
//         retentionRate,
//       });
//     }

//     return cohorts;
//   }
// }
