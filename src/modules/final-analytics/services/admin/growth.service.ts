// import { Injectable } from '@nestjs/common';
// import {
//   ActiveUsers,
//   PropertyMetrics,
//   MarketplaceEfficiency,
//   FeatureAdoption,
// } from '../../dto/admin/growth.dto';
// import { PrismaService } from '@/helper/prisma.service';
// import {
//   PropertyStatus,
//   BrokerBidStatus,
//   HousingType,
// } from '@prisma/client';

// @Injectable()
// export class GrowthAnalyticsService {
//   constructor(private prisma: PrismaService) {}

//   async getActiveUsers(): Promise<ActiveUsers> {
//     const now = new Date();
//     const thirtyDaysAgo = new Date(
//       now.getFullYear(),
//       now.getMonth(),
//       now.getDate() - 30,
//     );

//     // Get active broker firms (with active subscription and recent activity)
//     const [activeFirmsCurrent, activeFirmsPrevious] = await Promise.all([
//       this.prisma.brokerFirm.count({
//         where: {
//           brokerFirmSubscription: {
//             is: {
//               subscriptionStatus: 'ACTIVE',
//             },
//           },
//           updatedAt: { gte: thirtyDaysAgo },
//         },
//       }),
//       this.prisma.brokerFirm.count({
//         where: {
//           brokerFirmSubscription: {
//             is: {
//               subscriptionStatus: 'ACTIVE',
//             },
//           },
//           updatedAt: {
//             gte: new Date(
//               thirtyDaysAgo.getFullYear(),
//               thirtyDaysAgo.getMonth() - 1,
//               thirtyDaysAgo.getDate(),
//             ),
//             lt: thirtyDaysAgo,
//           },
//         },
//       }),
//     ]);

//     // Get active users trend for the last 6 months
//     const trendData = [];
//     for (let i = 5; i >= 0; i--) {
//       const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
//       const nextMonthStart = new Date(
//         now.getFullYear(),
//         now.getMonth() - i + 1,
//         1,
//       );

//       const activeFirms = await this.prisma.brokerFirm.count({
//         where: {
//           brokerFirmSubscription: {
//             is: {
//               subscriptionStatus: 'ACTIVE',
//             },
//           },
//           updatedAt: {
//             gte: monthStart,
//             lt: nextMonthStart,
//           },
//         },
//       });

//       trendData.push({
//         date: monthStart,
//         count: activeFirms,
//       });
//     }

//     // Get total active users across all roles
//     const activeUsers = await this.prisma.user.count({
//       where: {
//         status: 'ACTIVE',
//         updatedAt: { gte: thirtyDaysAgo },
//       },
//     });

//     // FIXED: Variable name corrected to match what's used in return statement
//     const activeFirmsChange =
//       activeFirmsPrevious > 0
//         ? ((activeFirmsCurrent - activeFirmsPrevious) / activeFirmsPrevious) *
//           100
//         : activeFirmsCurrent > 0
//           ? 100
//           : 0;

//     return {
//       totalActiveFirms: activeFirmsCurrent,
//       activeFirmsChange,  // Now using the correctly named variable
//       activeFirmsTrend: trendData,
//       activeUsers,
//     };
//   }

//   async getPropertyMetrics(): Promise<PropertyMetrics> {
//     // Get all properties with analytics using indexed query
//     const properties = await this.prisma.property.findMany({
//       where: {
//         propertyAnalytics: {
//           isNot: null
//         }
//       },
//       include: {
//         propertyAnalytics: true,
//       },
//       take: 10000 // Limit to prevent memory issues with large datasets
//     });

//     if (properties.length === 0) {
//       return {
//         totalListings: 0,
//         newListingsToday: 0,
//         newListingsWeek: 0,
//         statusDistribution: {
//           FOR_SALE: 0,
//           SOLD: 0,
//           UPCOMING: 0,
//         },
//         averageDaysOnMarket: 0,
//         averagePrice: 0,
//         byHousingType: null,
//       };
//     }

//     const now = new Date();
//     const todayStart = new Date(
//       now.getFullYear(),
//       now.getMonth(),
//       now.getDate(),
//     );
//     const weekAgo = new Date(
//       now.getFullYear(),
//       now.getMonth(),
//       now.getDate() - 7,
//     );

//     // Calculate new listings
//     const newListingsToday = properties.filter(
//       (p) => p.createdAt >= todayStart,
//     ).length;

//     const newListingsWeek = properties.filter(
//       (p) => p.createdAt >= weekAgo,
//     ).length;

//     // Calculate status distribution
//     const statusDistribution = properties.reduce(
//       (acc, p) => {
//         acc[p.status] = (acc[p.status] || 0) + 1;
//         return acc;
//       },
//       {} as Record<PropertyStatus, number>,
//     );

//     // Calculate average days on market for sold properties
//     const soldProperties = properties.filter((p) => p.status === 'SOLD');
//     const totalDaysOnMarket = soldProperties.reduce((sum, p) => {
//       if (p.propertyAnalytics) {
//         return sum + p.propertyAnalytics.daysInMarket;
//       }
//       return sum;
//     }, 0);

//     const averageDaysOnMarket =
//       soldProperties.length > 0 ? totalDaysOnMarket / soldProperties.length : 0;

//     // Calculate average price
//     const totalValue = properties.reduce((sum, p) => sum + p.price, 0);
//     const averagePrice = totalValue / properties.length;

//     // Calculate by housing type
//     const byHousingType = properties.reduce(
//       (acc, p) => {
//         acc[p.type] = (acc[p.type] || 0) + 1;
//         return acc;
//       },
//       {} as Record<HousingType, number>,
//     );

//     return {
//       totalListings: properties.length,
//       newListingsToday,
//       newListingsWeek,
//       statusDistribution: statusDistribution as Record<
//         'FOR_SALE' | 'SOLD' | 'UPCOMING',
//         number
//       >,
//       averageDaysOnMarket,
//       averagePrice,
//       byHousingType,
//     };
//   }

//   async getMarketplaceEfficiency(): Promise<MarketplaceEfficiency> {
//     // Get all broker bids with property and property sales
//     const bids = await this.prisma.brokerBid.findMany({
//       include: {
//         property: {
//           include: {
//             propertySale: true
//           }
//         }
//       },
//       take: 10000 // Limit to prevent memory issues
//     });

//     if (bids.length === 0) {
//       return {
//         totalBids: 0,
//         bidConversionRate: 0,
//         avgBidToSaleTime: 0,
//         bidStatusDistribution: {
//           SUBMITTED: 0,
//           REJECTED: 0,
//           APPROVED: 0,
//           EXPIRED: 0,
//         },
//         bookingFulfillmentRate: 0,
//         avgBookingDuration: 0,
//       };
//     }

//     // Calculate bid status distribution
//     const bidStatusDistribution = bids.reduce(
//       (acc, bid) => {
//         acc[bid.status] = (acc[bid.status] || 0) + 1;
//         return acc;
//       },
//       {} as Record<BrokerBidStatus, number>,
//     );

//     // Calculate bid conversion rate (bids to sales)
//     const soldBids = bids.filter((bid) =>
//       bid.property?.propertySale !== null
//     );
//     const bidConversionRate = (soldBids.length / bids.length) * 100;

//     // Calculate average time from bid to sale
//     let totalBidToSaleTime = 0;
//     let validConversionCount = 0;

//     soldBids.forEach((bid) => {
//       if (bid.createdAt && bid.property?.propertySale?.createdAt) {
//         const timeDiff =
//           bid.property.propertySale.createdAt.getTime() - bid.createdAt.getTime();
//         if (timeDiff > 0) {
//           totalBidToSaleTime += timeDiff;
//           validConversionCount++;
//         }
//       }
//     });

//     const avgBidToSaleTime =
//       validConversionCount > 0
//         ? totalBidToSaleTime / validConversionCount / (1000 * 60 * 60 * 24) // in days
//         : 0;

//     // Get booking data with indexed query
//     const bookings = await this.prisma.booking.findMany({
//       where: {
//         startTime: {
//           lte: new Date()
//         }
//       },
//       take: 10000 // Limit to prevent memory issues
//     });

//     if (bookings.length === 0) {
//       return {
//         totalBids: bids.length,
//         bidConversionRate,
//         avgBidToSaleTime,
//         bidStatusDistribution: bidStatusDistribution as Record<
//           'SUBMITTED' | 'REJECTED' | 'APPROVED' | 'EXPIRED',
//           number
//         >,
//         bookingFulfillmentRate: 0,
//         avgBookingDuration: 0,
//       };
//     }

//     // Calculate booking fulfillment rate
//     const fulfilledBookings = bookings.filter(
//       (b) => b.endTime < new Date() && b.startTime < new Date(),
//     ).length;

//     const bookingFulfillmentRate = (fulfilledBookings / bookings.length) * 100;

//     // Calculate average booking duration
//     const totalBookingDuration = bookings.reduce((sum, b) => {
//       return sum + (b.endTime.getTime() - b.startTime.getTime());
//     }, 0);

//     const avgBookingDuration =
//       totalBookingDuration / bookings.length / (1000 * 60); // in minutes

//     return {
//       totalBids: bids.length,
//       bidConversionRate,
//       avgBidToSaleTime,
//       bidStatusDistribution: bidStatusDistribution as Record<
//         'SUBMITTED' | 'REJECTED' | 'APPROVED' | 'EXPIRED',
//         number
//       >,
//       bookingFulfillmentRate,
//       avgBookingDuration,
//     };
//   }

//   async getFeatureAdoption(): Promise<FeatureAdoption> {
//     // Get all broker firms with indexed query
//     const firms = await this.prisma.brokerFirm.findMany({
//       include: {
//         templates: true,
//         favouriteTemplates: {
//           include: {
//             template: true
//           }
//         },
//         propertyBoostings: {
//           where: {
//             status: 'ACTIVE'
//           },
//           include: {
//             propertyBoostingPlan: true
//           }
//         },
//       },
//       take: 1000 // Limit to prevent memory issues
//     });

//     if (firms.length === 0) {
//       return {
//         templateUsage: {
//           totalTemplates: 0,
//           averagePerFirm: 0,
//           topTemplates: [],
//         },
//         boostingAdoption: {
//           totalBoostedProperties: 0,
//           adoptionRate: 0,
//           avgBoostingDuration: 0,
//           planDistribution: {
//             BASIC: 0,
//             POPULAR: 0,
//             PREMIUM: 0,
//             MAX: 0,
//           },
//         },
//         documentUsage: {
//           averageDocumentsPerProperty: 0,
//           mostCommonDocumentTypes: {},
//         },
//       };
//     }

//     // Template usage
//     const allTemplates = firms.flatMap((firm) => firm.template);
//     const totalTemplates = allTemplates.length;
//     const averagePerFirm = totalTemplates / firms.length;

//     // Get top templates by usage
//     const templateUsageCount = {};
//     firms.forEach((firm) => {
//       firm.favouriteTemplates.forEach((ft) => {
//         templateUsageCount[ft.templateId] =
//           (templateUsageCount[ft.templateId] || 0) + 1;
//       });
//     });

//     const topTemplates = allTemplates
//       .map((t) => ({
//         id: t.id,
//         name: t.name,
//         usageCount: templateUsageCount[t.id] || 0,
//       }))
//       .sort((a, b) => b.usageCount - a.usageCount)
//       .slice(0, 5);

//     // Boosting adoption
//     const allBoostings = firms.flatMap((firm) => firm.propertyBoostings);
//     const activeBoostings = allBoostings.filter((b) => b.status === 'ACTIVE');
//     const totalBoostedProperties = activeBoostings.length;
//     const adoptionRate = (activeBoostings.length / firms.length) * 100;

//     // Calculate average boosting duration
//     let totalDuration = 0;
//     let validCount = 0;

//     activeBoostings.forEach((boosting) => {
//       const duration =
//         boosting.endDate.getTime() - boosting.startDate.getTime();
//       if (duration > 0) {
//         totalDuration += duration;
//         validCount++;
//       }
//     });

//     const avgBoostingDuration =
//       validCount > 0
//         ? totalDuration / validCount / (1000 * 60 * 60 * 24) // in days
//         : 0;

//     // Plan distribution with normalization
//     const normalizePlanName = (name: string): keyof typeof planDistribution => {
//       const lowerName = name.toLowerCase();
//       if (lowerName.includes('basic')) return 'BASIC';
//       if (lowerName.includes('popular') || lowerName.includes('standard')) return 'POPULAR';
//       if (lowerName.includes('premium') || lowerName.includes('pro')) return 'PREMIUM';
//       if (lowerName.includes('max') || lowerName.includes('ultimate')) return 'MAX';
//       return 'MAX'; // Default for unrecognized plans
//     };

//     const planDistribution = {
//       BASIC: 0,
//       POPULAR: 0,
//       PREMIUM: 0,
//       MAX: 0
//     };

//     activeBoostings.forEach(boosting => {
//       if (boosting.propertyBoostingPlan) {
//         const category = normalizePlanName(boosting.propertyBoostingPlan.name);
//         planDistribution[category]++;
//       }
//     });

//     // Document usage - use indexed query to avoid performance issues
//     const properties = await this.prisma.property.findMany({
//       where: {
//         brokerFirmId: {
//           in: firms.map(f => f.id)
//         }
//       },
//       select: {
//         id: true
//       }
//     });

//     const propertyIds = properties.map(p => p.id);

//     // Fetch documents in chunks to avoid query size limits
//     const documentTypeCount = {};
//     const chunkSize = 100;

//     for (let i = 0; i < propertyIds.length; i += chunkSize) {
//       const chunk = propertyIds.slice(i, i + chunkSize);
//       const documents = await this.prisma.propertyDocument.findMany({
//         where: {
//           propertyId: {
//             in: chunk
//           }
//         },
//         select: {
//           name: true
//         }
//       });

//       documents.forEach(doc => {
//         const docType = doc.name || 'Other';
//         documentTypeCount[docType] = (documentTypeCount[docType] || 0) + 1;
//       });
//     }

//     const totalDocuments = Object.values(documentTypeCount).reduce((sum, count) => sum + (count as number), 0);
//     const averageDocumentsPerProperty = totalDocuments / properties.length;

//     return {
//       templateUsage: {
//         totalTemplates,
//         averagePerFirm,
//         topTemplates,
//       },
//       boostingAdoption: {
//         totalBoostedProperties,
//         adoptionRate,
//         avgBoostingDuration,
//         planDistribution: planDistribution as Record<
//           'BASIC' | 'POPULAR' | 'PREMIUM' | 'MAX',
//           number
//         >,
//       },
//       documentUsage: {
//         averageDocumentsPerProperty,
//         mostCommonDocumentTypes: documentTypeCount,
//       },
//     };
//   }
// }
