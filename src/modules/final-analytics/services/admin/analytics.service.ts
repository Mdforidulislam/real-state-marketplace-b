// import { Injectable } from '@nestjs/common';
// import { PrismaService } from '@/helper/prisma.service';
// import {
//   MRRData,
//   MRRBreakdown,
//   PaymentSuccessRate,
//   ChurnRate,
//   ChurnCohort
// } from '../../dto/admin/financial.dto';
// import {
//   PlanName,
// } from '@prisma/client';

// @Injectable()
// export class FinancialAnalyticsService {
//   constructor(private prisma: PrismaService) {}

//   async calculateMRR(): Promise<MRRData> {
//     // Get current month and previous month dates
//     const now = new Date();
//     const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
//     const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

//     // Calculate MRR components in parallel
//     const [
//       totalMRR,
//       newMRR,
//       expansionMRR,
//       contractionMRR,
//       churnedMRR,
//       previousMonthMRR
//     ] = await Promise.all([
//       this.calculateTotalMRR(currentMonth),
//       this.calculateNewMRR(currentMonth),
//       this.calculateExpansionMRR(currentMonth),
//       this.calculateContractionMRR(currentMonth),
//       this.calculateChurnedMRR(currentMonth),
//       this.calculateTotalMRR(previousMonth)
//     ]);

//     return {
//       total: totalMRR,
//       newMRR,
//       expansionMRR,
//       contractionMRR,
//       churnedMRR,
//       netNewMRR: newMRR + expansionMRR - contractionMRR,
//       previousMonthMRR,
//       mrrGrowthRate: previousMonthMRR > 0
//         ? ((totalMRR - previousMonthMRR) / previousMonthMRR) * 100
//         : 0
//     };
//   }

//   private async calculateTotalMRR(month: Date): Promise<number> {
//     const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
//     const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 1);

//     // Calculate MRR from active subscriptions using indexed queries
//     const [brokerFirmSubs, propertySubs, boostingSubs] = await Promise.all([
//       this.prisma.brokerFirmSubscription.findMany({
//         where: {
//           subscriptionStatus: 'ACTIVE',
//           createdAt: { lte: monthEnd }
//         },
//         select: {
//           brokerFirmSubscriptionPlanId: true
//         }
//       }),
//       this.prisma.propertySubscription.findMany({
//         where: {
//           subscriptionStatus: 'ACTIVE',
//           createdAt: { lte: monthEnd }
//         },
//         select: {
//           propertySubscriptionPlanId: true
//         }
//       }),
//       this.prisma.propertyBoosting.findMany({
//         where: {
//           status: 'ACTIVE',
//           startDate: { lte: monthEnd },
//           endDate: { gte: monthStart }
//         },
//         select: {
//           propertyBoostingPlanId: true,
//           startDate: true,
//           endDate: true
//         }
//       })
//     ]);

//     // Batch fetch plan details to avoid N+1 queries
//     const [brokerPlans, propertyPlans, boostingPlans] = await Promise.all([
//       this.fetchBrokerFirmPlans(brokerFirmSubs.map(sub => sub.brokerFirmSubscriptionPlanId)),
//       this.fetchPropertyPlans(propertySubs.map(sub => sub.propertySubscriptionPlanId)),
//       this.fetchBoostingPlans(boostingSubs.map(sub => sub.propertyBoostingPlanId))
//     ]);

//     // Calculate total MRR
//     let totalMRR = 0;

//     // Broker firm subscriptions (1:1 with plan)
//     totalMRR += brokerFirmSubs.length * (brokerPlans[0]?.price || 0);

//     // Property subscriptions (1:1 with plan)
//     totalMRR += propertySubs.length * (propertyPlans[0]?.price || 0);

//     // Boosting subscriptions (pro-rated for the month)
//     const monthDays = (monthEnd.getTime() - monthStart.getTime()) / (1000 * 60 * 60 * 24);

//     boostingSubs.forEach(boosting => {
//       const plan = boostingPlans.find(p => p.id === boosting.propertyBoostingPlanId);
//       if (!plan) return;

//       const activeDays = Math.min(
//         boosting.endDate.getTime(), monthEnd.getTime()
//       ) - Math.max(
//         boosting.startDate.getTime(), monthStart.getTime()
//       );

//       const dailyRate = plan.price / plan.durationInDays;
//       totalMRR += (dailyRate * (activeDays / (1000 * 60 * 60 * 24)));
//     });

//     return totalMRR;
//   }

//   private async fetchBrokerFirmPlans(planIds: string[]): Promise<{ id: string; price: number }[]> {
//     if (planIds.length === 0) return [];

//     // Use chunking for large datasets to avoid query size limits
//     const chunks = chunk(planIds, 100);
//     const results = [];

//     for (const chunk of chunks) {
//       const plans = await this.prisma.brokerFirmSubscriptionPlan.findMany({
//         where: {
//           id: { in: chunk }
//         },
//         select: {
//           id: true,
//           price: true
//         }
//       });
//       results.push(...plans);
//     }

//     return results;
//   }

//   private async fetchPropertyPlans(planIds: string[]): Promise<{ id: string; price: number }[]> {
//     if (planIds.length === 0) return [];

//     const chunks = chunk(planIds, 100);
//     const results = [];

//     for (const chunk of chunks) {
//       const plans = await this.prisma.propertySubscriptionPlan.findMany({
//         where: {
//           id: { in: chunk }
//         },
//         select: {
//           id: true,
//           price: true
//         }
//       });
//       results.push(...plans);
//     }

//     return results;
//   }

//   private async fetchBoostingPlans(planIds: string[]): Promise<{ id: string; price: number; durationInDays: number }[]> {
//     if (planIds.length === 0) return [];

//     const chunks = chunk(planIds, 100);
//     const results = [];

//     for (const chunk of chunks) {
//       const plans = await this.prisma.propertyBoostingPlan.findMany({
//         where: {
//           id: { in: chunk }
//         },
//         select: {
//           id: true,
//           price: true,
//           durationInDays: true
//         }
//       });
//       results.push(...plans);
//     }

//     return results;
//   }

//   private async calculateNewMRR(month: Date): Promise<number> {
//     const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 1);

//     // Get new subscriptions in the current month
//     const [brokerSubs, propertySubs] = await Promise.all([
//       this.prisma.brokerFirmSubscription.findMany({
//         where: {
//           subscriptionStatus: 'ACTIVE',
//           createdAt: {
//             gte: month,
//             lt: monthEnd
//           }
//         },
//         select: {
//           brokerFirmSubscriptionPlanId: true
//         }
//       }),
//       this.prisma.propertySubscription.findMany({
//         where: {
//           subscriptionStatus: 'ACTIVE',
//           createdAt: {
//             gte: month,
//             lt: monthEnd
//           }
//         },
//         select: {
//           propertySubscriptionPlanId: true
//         }
//       })
//     ]);

//     // Batch fetch plan details
//     const [brokerPlans, propertyPlans] = await Promise.all([
//       this.fetchBrokerFirmPlans(brokerSubs.map(sub => sub.brokerFirmSubscriptionPlanId)),
//       this.fetchPropertyPlans(propertySubs.map(sub => sub.propertySubscriptionPlanId))
//     ]);

//     // Calculate new MRR
//     let newMRR = 0;

//     // Broker firm subscriptions
//     newMRR += brokerSubs.length * (brokerPlans[0]?.price || 0);

//     // Property subscriptions
//     newMRR += propertySubs.length * (propertyPlans[0]?.price || 0);

//     return newMRR;
//   }

//   private async calculateExpansionMRR(month: Date): Promise<number> {
//     const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 1);

//     // Get subscription upgrades within the month
//     const [brokerUpgrades, propertyUpgrades] = await Promise.all([
//       this.prisma.brokerFirmSubscriptionHistory.findMany({
//         where: {
//           createdAt: {
//             gte: month,
//             lt: monthEnd
//           },
//           previousBrokerFirmSubscriptionPlanId: {
//             not: null
//           }
//         },
//         include: {
//           brokerFirmSubscriptionPlan: true,
//           previousBrokerFirmSubscriptionPlan: true
//         }
//       }),
//       this.prisma.propertySubscriptionHistory.findMany({
//         where: {
//           createdAt: {
//             gte: month,
//             lt: monthEnd
//           },
//           previousPropertySubscriptionPlanId: {
//             not: null
//           }
//         },
//         include: {
//           propertySubscriptionPlan: true,
//           previousPropertySubscriptionPlan: true
//         }
//       })
//     ]);

//     // Calculate expansion MRR
//     let expansionMRR = 0;

//     // Broker firm upgrades
//     brokerUpgrades.forEach(upgrade => {
//       if (upgrade.brokerFirmSubscriptionPlan.price > upgrade.previousBrokerFirmSubscriptionPlan.price) {
//         expansionMRR += upgrade.brokerFirmSubscriptionPlan.price - upgrade.previousBrokerFirmSubscriptionPlan.price;
//       }
//     });

//     // Property subscription upgrades
//     propertyUpgrades.forEach(upgrade => {
//       if (upgrade.propertySubscriptionPlan.price > upgrade.previousPropertySubscriptionPlan.price) {
//         expansionMRR += upgrade.propertySubscriptionPlan.price - upgrade.previousPropertySubscriptionPlan.price;
//       }
//     });

//     return expansionMRR;
//   }

//   private async calculateContractionMRR(month: Date): Promise<number> {
//     const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 1);

//     // Get subscription downgrades within the month
//     const [brokerDowngrades, propertyDowngrades] = await Promise.all([
//       this.prisma.brokerFirmSubscriptionHistory.findMany({
//         where: {
//           createdAt: {
//             gte: month,
//             lt: monthEnd
//           },
//           previousBrokerFirmSubscriptionPlanId: {
//             not: null
//           }
//         },
//         include: {
//           brokerFirmSubscriptionPlan: true,
//           previousBrokerFirmSubscriptionPlan: true
//         }
//       }),
//       this.prisma.propertySubscriptionHistory.findMany({
//         where: {
//           createdAt: {
//             gte: month,
//             lt: monthEnd
//           },
//           previousPropertySubscriptionPlanId: {
//             not: null
//           }
//         },
//         include: {
//           propertySubscriptionPlan: true,
//           previousPropertySubscriptionPlan: true
//         }
//       })
//     ]);

//     // Calculate contraction MRR
//     let contractionMRR = 0;

//     // Broker firm downgrades
//     brokerDowngrades.forEach(downgrade => {
//       if (downgrade.brokerFirmSubscriptionPlan.price < downgrade.previousBrokerFirmSubscriptionPlan.price) {
//         contractionMRR += downgrade.previousBrokerFirmSubscriptionPlan.price - downgrade.brokerFirmSubscriptionPlan.price;
//       }
//     });

//     // Property subscription downgrades
//     propertyDowngrades.forEach(downgrade => {
//       if (downgrade.propertySubscriptionPlan.price < downgrade.previousPropertySubscriptionPlan.price) {
//         contractionMRR += downgrade.previousPropertySubscriptionPlan.price - downgrade.propertySubscriptionPlan.price;
//       }
//     });

//     return contractionMRR;
//   }

//   private async calculateChurnedMRR(month: Date): Promise<number> {
//     const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 1);

//     const [churnedBrokerSubs, churnedPropertySubs] = await Promise.all([
//       this.prisma.brokerFirmSubscription.findMany({
//         where: {
//           OR: [
//             {
//               subscriptionStatus: 'CANCELED',
//               updatedAt: {
//                 gte: month,
//                 lt: monthEnd
//               }
//             },
//             {
//               expiresAt: {
//                 gte: month,
//                 lt: monthEnd
//               },
//               subscriptionStatus: 'EXPIRED'
//             }
//           ]
//         },
//         include: { brokerFirmSubscriptionPlan: true }
//       }),
//       this.prisma.propertySubscription.findMany({
//         where: {
//           OR: [
//             {
//               subscriptionStatus: 'CANCELED',
//               updatedAt: {
//                 gte: month,
//                 lt: monthEnd
//               }
//             },
//             {
//               expiresAt: {
//                 gte: month,
//                 lt: monthEnd
//               },
//               subscriptionStatus: 'EXPIRED'
//             }
//           ]
//         },
//         include: {
//           propertySubscriptionPlan: true
//         }
//       })
//     ]);

//     // Calculate churned MRR
//     let churnedMRR = 0;

//     // Broker firm churn
//     churnedMRR += churnedBrokerSubs.reduce((sum, sub) =>
//       sum + sub.brokerFirmSubscriptionPlan.price, 0);

//     // Property subscription churn
//     churnedMRR += churnedPropertySubs.reduce((sum, sub) =>
//       sum + sub.propertySubscriptionPlan.price, 0);

//     return churnedMRR;
//   }

//   async getMRRBreakdown(): Promise<MRRBreakdown> {
//     const now = new Date();
//     const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
//     const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

//     // Get all active subscriptions with indexed queries
//     const [
//       brokerFirmSubs,
//       propertySubs,
//       boostingSubs,
//       commissions
//     ] = await Promise.all([
//       this.prisma.brokerFirmSubscription.findMany({
//         where: {
//           subscriptionStatus: 'ACTIVE',
//           createdAt: { lte: monthEnd }
//         },
//         select: {
//           brokerFirmSubscriptionPlanId: true
//         }
//       }),
//       this.prisma.propertySubscription.findMany({
//         where: {
//           subscriptionStatus: 'ACTIVE',
//           createdAt: { lte: monthEnd }
//         },
//         select: {
//           propertySubscriptionPlanId: true
//         }
//       }),
//       this.prisma.propertyBoosting.findMany({
//         where: {
//           status: 'ACTIVE',
//           startDate: { lte: monthEnd },
//           endDate: { gte: currentMonth }
//         },
//         select: {
//           propertyBoostingPlanId: true,
//           startDate: true,
//           endDate: true
//         }
//       }),
//       this.prisma.propertySale.aggregate({
//         _sum: { brokerCommissionPrice: true }
//       })
//     ]);

//     // Batch fetch plan details
//     const [brokerPlans, propertyPlans, boostingPlans] = await Promise.all([
//       this.fetchBrokerFirmPlans(brokerFirmSubs.map(sub => sub.brokerFirmSubscriptionPlanId)),
//       this.fetchPropertyPlans(propertySubs.map(sub => sub.propertySubscriptionPlanId)),
//       this.fetchBoostingPlans(boostingSubs.map(sub => sub.propertyBoostingPlanId))
//     ]);

//     // Calculate MRR by plan for broker firms
//     const brokerPlanMap = new Map<PlanName, { count: number; revenue: number }>();

//     // Get plan names with prices
//     const planNameMap = new Map<string, { name: PlanName; price: number }>();

//     brokerPlans.forEach(plan => {
//       planNameMap.set(plan.id, {
//         name: plan.name as PlanName,
//         price: plan.price
//       });
//     });

//     propertyPlans.forEach(plan => {
//       planNameMap.set(plan.id, {
//         name: plan.name as PlanName,
//         price: plan.price
//       });
//     });

//     // Broker firm subscriptions
//     brokerFirmSubs.forEach(sub => {
//       const plan = planNameMap.get(sub.brokerFirmSubscriptionPlanId);
//       if (!plan) return;

//       if (!brokerPlanMap.has(plan.name)) {
//         brokerPlanMap.set(plan.name, { count: 0, revenue: 0 });
//       }
//       const planData = brokerPlanMap.get(plan.name);
//       planData.count++;
//       planData.revenue += plan.price;
//     });

//     // Property subscriptions
//     propertySubs.forEach(sub => {
//       const plan = planNameMap.get(sub.propertySubscriptionPlanId);
//       if (!plan) return;

//       if (!brokerPlanMap.has(plan.name)) {
//         brokerPlanMap.set(plan.name, { count: 0, revenue: 0 });
//       }
//       const planData = brokerPlanMap.get(plan.name);
//       planData.count++;
//       planData.revenue += plan.price;
//     });

//     // Calculate boosting revenue (pro-rated for current month)
//     const monthDays = (monthEnd.getTime() - currentMonth.getTime()) / (1000 * 60 * 60 * 24);

//     let boostingRevenue = 0;
//     boostingSubs.forEach(boosting => {
//       const plan = boostingPlans.find(p => p.id === boosting.propertyBoostingPlanId);
//       if (!plan) return;

//       const activeDays = Math.min(
//         boosting.endDate.getTime(), monthEnd.getTime()
//       ) - Math.max(
//         boosting.startDate.getTime(), currentMonth.getTime()
//       );

//       const dailyRate = plan.price / plan.durationInDays;
//       boostingRevenue += (dailyRate * (activeDays / (1000 * 60 * 60 * 24)));
//     });

//     // Calculate commission revenue
//     const commissionRevenue = commissions._sum.brokerCommissionPrice || 0;

//     // Combine all revenue sources
//     const total =
//       Array.from(brokerPlanMap.values()).reduce((sum, p) => sum + p.revenue, 0) +
//       boostingRevenue +
//       commissionRevenue;

//     // Format plan data
//     const byPlan = Array.from(brokerPlanMap.entries()).map(([planName, data]) => ({
//       planName,
//       count: data.count,
//       revenue: data.revenue,
//       churnRate: await this.calculateChurnRateForPlan('BROKER_FIRM', planName)
//     }));

//     return {
//       total,
//       byPlan,
//       bySource: {
//         brokerFirmSubscriptions: Array.from(brokerPlanMap.values()).reduce((sum, p) => sum + p.revenue, 0),
//         propertySubscriptions: 0, // Not applicable in this schema
//         propertyBoosting: boostingRevenue,
//         commissions: commissionRevenue
//       }
//     };
//   }

//   private async calculateChurnRateForPlan(planType: 'BROKER_FIRM' | 'PROPERTY', planName: PlanName): Promise<number> {
//     const now = new Date();
//     const thirtyDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);

//     // Get active subscriptions 30 days ago
//     let activeSubs30DaysAgo = 0;
//     let churnedSubs = 0;

//     if (planType === 'BROKER_FIRM') {
//       activeSubs30DaysAgo = await this.prisma.brokerFirmSubscription.count({
//         where: {
//           brokerFirmSubscriptionPlan: {
//             planName: planName
//           },
//           createdAt: { lte: thirtyDaysAgo },
//           OR: [
//             { expiresAt: { gt: thirtyDaysAgo } },
//             { subscriptionStatus: 'ACTIVE' }
//           ]
//         }
//       });

//       churnedSubs = await this.prisma.brokerFirmSubscription.count({
//         where: {
//           brokerFirmSubscriptionPlan: {
//             planName: planName
//           },
//           OR: [
//             {
//               subscriptionStatus: 'CANCELED',
//               updatedAt: { gte: thirtyDaysAgo }
//             },
//             {
//               expiresAt: { gte: thirtyDaysAgo, lt: now },
//               subscriptionStatus: 'EXPIRED'
//             }
//           ]
//         }
//       });
//     } else {
//       activeSubs30DaysAgo = await this.prisma.propertySubscription.count({
//         where: {
//           propertySubscriptionPlan: {
//             planName: planName
//           },
//           createdAt: { lte: thirtyDaysAgo },
//           OR: [
//             { expiresAt: { gt: thirtyDaysAgo } },
//             { subscriptionStatus: 'ACTIVE' }
//           ]
//         }
//       });

//       churnedSubs = await this.prisma.propertySubscription.count({
//         where: {
//           propertySubscriptionPlan: {
//             planName: planName
//           },
//           OR: [
//             {
//               subscriptionStatus: 'CANCELED',
//               updatedAt: { gte: thirtyDaysAgo }
//             },
//             {
//               expiresAt: { gte: thirtyDaysAgo, lt: now },
//               subscriptionStatus: 'EXPIRED'
//             }
//           ]
//         }
//       });
//     }

//     return activeSubs30DaysAgo > 0
//       ? (churnedSubs / activeSubs30DaysAgo) * 100
//       : 0;
//   }

//   async getPaymentSuccessRate(): Promise<PaymentSuccessRate> {
//     const now = new Date();
//     const thirtyDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);

//     // Get all payment attempts in the last 30 days using indexed query
//     const payments = await this.prisma.payment.findMany({
//       where: {
//         paymentDate: { gte: thirtyDaysAgo },
//         paymentStatus: {
//           in: ['SUCCEEDED', 'REQUIRES_CAPTURE', 'FAILED', 'CANCELED']
//         }
//       },
//       select: {
//         paymentStatus: true,
//         createdAt: true,
//         updatedAt: true,
//         data: true
//       }
//     });

//     if (payments.length === 0) {
//       return {
//         totalAttempts: 0,
//         successful: 0,
//         failed: 0,
//         successRate: 0,
//         failureReasons: {},
//         averageProcessingTime: 0
//       };
//     }

//     // Calculate success rate
//     const successful = payments.filter(p =>
//       p.paymentStatus === 'SUCCEEDED' || p.paymentStatus === 'REQUIRES_CAPTURE'
//     ).length;

//     const failed = payments.filter(p =>
//       p.paymentStatus === 'FAILED' || p.paymentStatus === 'CANCELED'
//     ).length;

//     // Calculate failure reasons with safe parsing
//     const failureReasons = {};

//     payments
//       .filter(p => p.paymentStatus === 'FAILED')
//       .forEach(p => {
//         let reason = 'unknown';
//         try {
//           if (p.data) {
//             const data = JSON.parse(p.data);
//             reason = data.error?.code || data.error?.message || 'unknown';
//           }
//         } catch (e) {
//           reason = 'parsing_error';
//         }

//         failureReasons[reason] = (failureReasons[reason] || 0) + 1;
//       });

//     // Calculate average processing time with null safety
//     let totalProcessingTime = 0;
//     let validCount = 0;

//     payments.forEach(p => {
//       if (p.createdAt && p.updatedAt) {
//         const processingTime = p.updatedAt.getTime() - p.createdAt.getTime();
//         if (processingTime > 0) {
//           totalProcessingTime += processingTime;
//           validCount++;
//         }
//       }
//     });

//     const averageProcessingTime = validCount > 0
//       ? totalProcessingTime / validCount / 1000 // in seconds
//       : 0;

//     return {
//       totalAttempts: payments.length,
//       successful,
//       failed,
//       successRate: (successful / payments.length) * 100,
//       failureReasons,
//       averageProcessingTime
//     };
//   }

//   async getChurnRate(): Promise<ChurnRate> {
//     const now = new Date();
//     const thirtyDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);

//     // Get active firms 30 days ago using indexed query
//     const activeFirms30DaysAgo = await this.prisma.brokerFirm.count({
//       where: {
//         createdAt: { lte: thirtyDaysAgo },
//         brokerFirmSubscription: {
//           is: {
//             subscriptionStatus: 'ACTIVE'
//           }
//         }
//       }
//     });

//     // Get firms that churned in the last 30 days
//     const churnedFirms = await this.prisma.brokerFirm.count({
//       where: {
//         OR: [
//           {
//             brokerFirmSubscription: {
//               is: {
//                 subscriptionStatus: 'CANCELED',
//                 updatedAt: { gte: thirtyDaysAgo }
//               }
//             }
//           },
//           {
//             brokerFirmSubscription: {
//               is: {
//                 expiresAt: { gte: thirtyDaysAgo, lt: now },
//                 subscriptionStatus: 'EXPIRED'
//               }
//             }
//           }
//         ]
//       }
//     });

//     // Get voluntary vs involuntary churn
//     const [voluntaryChurn, involuntaryChurn] = await Promise.all([
//       this.prisma.brokerFirm.count({
//         where: {
//           brokerFirmSubscription: {
//             is: {
//               cancelRequest: true,
//               updatedAt: { gte: thirtyDaysAgo }
//             }
//           }
//         }
//       }),
//       this.prisma.brokerFirm.count({
//         where: {
//           brokerFirmSubscription: {
//             is: {
//               cancelRequest: false,
//               updatedAt: { gte: thirtyDaysAgo }
//             }
//           }
//         }
//       })
//     ]);

//     // Calculate churn rate
//     const monthlyChurnRate = activeFirms30DaysAgo > 0
//       ? (churnedFirms / activeFirms30DaysAgo) * 100
//       : 0;

//     // Calculate annual churn rate (compounded monthly)
//     const annualChurnRate = 100 * (1 - Math.pow(1 - (monthlyChurnRate / 100), 12));

//     // Get churn reasons (from payment failures and cancel requests)
//     const [paymentFailures, cancelRequests] = await Promise.all([
//       this.prisma.payment.count({
//         where: {
//           paymentStatus: 'FAILED',
//           paymentDate: { gte: thirtyDaysAgo }
//         }
//       }),
//       this.prisma.brokerFirm.count({
//         where: {
//           brokerFirmSubscription: {
//             is: {
//               cancelRequest: true,
//               updatedAt: { gte: thirtyDaysAgo }
//             }
//           }
//         }
//       })
//     ]);

//     const totalChurn = churnedFirms;
//     const churnReasons = {
//       'Payment Failure': totalChurn > 0 ? Math.round((paymentFailures / totalChurn) * 100) : 0,
//       'Voluntary Cancellation': totalChurn > 0 ? Math.round((cancelRequests / totalChurn) * 100) : 0,
//       'Service Issues': totalChurn > 0 ? Math.round((involuntaryChurn / totalChurn) * 100) : 0,
//       'Other': totalChurn > 0 ? 100 - Math.round((paymentFailures + cancelRequests + involuntaryChurn) / totalChurn * 100) : 0
//     };

//     return {
//       monthlyChurnRate,
//       annualChurnRate,
//       voluntaryChurn,
//       involuntaryChurn,
//       churnReasons
//     };
//   }

//   async getChurnCohortAnalysis(): Promise<ChurnCohort[]> {
//     const cohorts = [];

//     // Get cohorts for the last 12 months
//     for (let i = 11; i >= 0; i--) {
//       const cohortMonth = new Date(new Date().getFullYear(), new Date().getMonth() - i, 1);
//       const nextMonth = new Date(cohortMonth.getFullYear(), cohortMonth.getMonth() + 1, 1);

//       // Get firms that started in this cohort
//       const startingFirms = await this.prisma.brokerFirm.count({
//         where: {
//           brokerFirmSubscription: {
//             is: {
//               createdAt: {
//                 gte: cohortMonth,
//                 lt: nextMonth
//               }
//             }
//           }
//         }
//       });

//       if (startingFirms === 0) continue;

//       // Get firms still active from this cohort
//       const activeFirms = await this.prisma.brokerFirm.count({
//         where: {
//           brokerFirmSubscription: {
//             is: {
//               createdAt: {
//                 gte: cohortMonth,
//                 lt: nextMonth
//               },
//               subscriptionStatus: 'ACTIVE'
//             }
//           }
//         }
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
//         retentionRate
//       });
//     }

//     return cohorts;
//   }
// }
