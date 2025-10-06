import { PrismaService } from '@/helper/prisma.service';
import { Injectable } from '@nestjs/common';
import {
  BidAnalysis,
  BoostingROI,
  SalesPerformance,
} from '../../dto/broker-firm/sales.dto';

@Injectable()
export class SalesAnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getSalesPerformance(firmId: string): Promise<SalesPerformance> {
    // Get all properties for this firm
    const properties = await this.prisma.property.findMany({
      where: { brokerFirmId: firmId },
      include: {
        propertySale: true,
        brokerBids: {
          where: { status: 'APPROVED' },
        },
      },
    });

    if (properties.length === 0) {
      return {
        totalSales: 0,
        salesValue: 0,
        winRate: 0,
        avgCommissionEarned: 0,
        commissionBreakdown: {
          percentageBased: 0,
          fixedAmount: 0,
        },
        salesTrend: [],
        topPerformingBrokers: [],
      };
    }

    // Calculate sales metrics
    const soldProperties = properties.filter((p) => p.propertySale !== null);
    const totalSales = soldProperties.length;
    const salesValue = soldProperties.reduce(
      (sum, p) => sum + (p.propertySale?.price || 0),
      0,
    );

    // Calculate win rate (approved bids that resulted in sale)
    const totalApprovedBids = properties.reduce(
      (sum, p) => sum + p.brokerBids.length,
      0,
    );
    const winRate =
      totalApprovedBids > 0 ? (totalSales / totalApprovedBids) * 100 : 0;

    // Calculate commission metrics
    const totalCommission = soldProperties.reduce(
      (sum, p) => sum + (p.propertySale?.brokerCommissionPrice || 0),
      0,
    );

    const avgCommissionEarned =
      totalSales > 0 ? totalCommission / totalSales : 0;

    // Commission breakdown
    const percentageBased = soldProperties.filter(
      (p) => p.propertySale?.brokerCommisionType === 'PERCENTAGE',
    ).length;

    const fixedAmount = soldProperties.length - percentageBased;

    // Sales trend (last 6 months)
    const now = new Date();
    const salesTrend = [];

    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonthStart = new Date(
        now.getFullYear(),
        now.getMonth() - i + 1,
        1,
      );

      const monthlySales = soldProperties.filter(
        (p) =>
          p.propertySale?.createdAt >= monthStart &&
          p.propertySale?.createdAt < nextMonthStart,
      );

      salesTrend.push({
        date: monthStart,
        count: monthlySales.length,
        value: monthlySales.reduce(
          (sum, p) => sum + (p.propertySale?.price || 0),
          0,
        ),
      });
    }

    // Top performing brokers
    const brokers = await this.prisma.broker.findMany({
      where: { brokerFirmId: firmId },
      include: {
        propertySales: true,
        bidsWon: true,
      },
    });

    const topPerformingBrokers = brokers
      .map((broker) => ({
        brokerId: broker.id,
        name: broker.fullName || 'Unnamed Broker',
        salesCount: broker.propertySales.length,
        salesValue: broker.propertySales.reduce(
          (sum, sale) => sum + sale.price,
          0,
        ),
        winRate:
          broker.bidsWon.length > 0
            ? (broker.propertySales.length / broker.bidsWon.length) * 100
            : 0,
      }))
      .sort((a, b) => b.salesValue - a.salesValue)
      .slice(0, 5);

    return {
      totalSales,
      salesValue,
      winRate,
      avgCommissionEarned,
      commissionBreakdown: {
        percentageBased,
        fixedAmount,
      },
      salesTrend,
      topPerformingBrokers,
    };
  }

  async getBidAnalysis(firmId: string): Promise<BidAnalysis> {
    // Get all bids for this firm's properties
    const bids = await this.prisma.brokerBid.findMany({
      where: {
        property: {
          brokerFirmId: firmId,
        },
      },
      include: {
        property: true,
        propertySale: true,
      },
    });

    if (bids.length === 0) {
      return {
        totalBids: 0,
        bidStatusDistribution: {
          SUBMITTED: 0,
          REJECTED: 0,
          APPROVED: 0,
          EXPIRED: 0,
        },
        avgBidValue: 0,
        bidValueDistribution: [],
        winRateByPriceRange: [],
        avgTimeToSale: 0,
      };
    }

    // Bid status distribution
    const bidStatusDistribution = bids.reduce(
      (acc, bid) => {
        acc[bid.status] = (acc[bid.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    // Average bid value (only for bids with a price)
    const pricedBids = bids.filter((b) => b.price !== null);
    const avgBidValue =
      pricedBids.length > 0
        ? pricedBids.reduce((sum, b) => sum + (b.price || 0), 0) /
          pricedBids.length
        : 0;

    // Bid value distribution
    const bidValueDistribution = this.calculateValueDistribution(
      pricedBids,
      'price',
      5,
    );

    // Win rate by price range
    const winRateByPriceRange = this.calculateWinRateByPriceRange(bids);

    // Average time to sale for won bids
    let totalBidToSaleTime = 0;
    let validConversionCount = 0;

    const wonBids = bids.filter((b) => b.propertySale !== null);
    wonBids.forEach((bid) => {
      if (bid.createdAt && bid.propertySale?.createdAt) {
        const timeDiff =
          bid.propertySale.createdAt.getTime() - bid.createdAt.getTime();
        if (timeDiff > 0) {
          totalBidToSaleTime += timeDiff;
          validConversionCount++;
        }
      }
    });

    const avgTimeToSale =
      validConversionCount > 0
        ? totalBidToSaleTime / validConversionCount / (1000 * 60 * 60 * 24) // in days
        : 0;

    return {
      totalBids: bids.length,
      bidStatusDistribution: bidStatusDistribution as Record<
        'SUBMITTED' | 'REJECTED' | 'APPROVED' | 'EXPIRED',
        number
      >,
      avgBidValue,
      bidValueDistribution,
      winRateByPriceRange,
      avgTimeToSale,
    };
  }

  private calculateValueDistribution(
    items: any[],
    field: string,
    numRanges: number,
  ) {
    // Filter out null/undefined values
    const values = items
      .map((item) => item[field])
      .filter((value) => value !== null && value !== undefined)
      .sort((a, b) => a - b);

    if (values.length === 0) return [];

    // Calculate range size
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const rangeSize = (maxValue - minValue) / numRanges;

    // Create ranges and count values in each
    const distribution = [];
    for (let i = 0; i < numRanges; i++) {
      const start = minValue + i * rangeSize;
      const end = i === numRanges - 1 ? maxValue : start + rangeSize;

      const count = values.filter((v) => v >= start && v <= end).length;
      const percentage = (count / values.length) * 100;

      distribution.push({
        range: `$${start.toFixed(0)} - $${end.toFixed(0)}`,
        count,
        percentage,
      });
    }

    return distribution;
  }

  private calculateWinRateByPriceRange(bids: any[]) {
    const pricedBids = bids.filter((b) => b.price !== null);

    if (pricedBids.length === 0) return [];

    // Create price ranges
    const minPrice = Math.min(...pricedBids.map((b) => b.price));
    const maxPrice = Math.max(...pricedBids.map((b) => b.price));
    const rangeSize = (maxPrice - minPrice) / 5;

    const ranges = [];
    for (let i = 0; i < 5; i++) {
      const start = minPrice + i * rangeSize;
      const end = i === 4 ? maxPrice : start + rangeSize;

      const rangeBids = pricedBids.filter(
        (b) => b.price >= start && b.price <= end,
      );
      const wonBids = rangeBids.filter((b) => b.propertySale !== null);

      ranges.push({
        range: `$${Math.round(start)} - $${Math.round(end)}`,
        winRate:
          rangeBids.length > 0 ? (wonBids.length / rangeBids.length) * 100 : 0,
      });
    }

    return ranges;
  }

  async getBoostingROI(firmId: string): Promise<BoostingROI> {
    // Get all boosted properties for this firm
    const boostedProperties = await this.prisma.propertyBoosting.findMany({
      where: {
        property: {
          brokerFirmId: firmId,
        },
        status: 'ACTIVE',
      },
      include: {
        property: {
          include: {
            propertyAnalytics: true,
            propertySale: true,
          },
        },
        propertyBoostingPlan: true,
      },
    });

    if (boostedProperties.length === 0) {
      return {
        totalBoostedProperties: 0,
        avgViewsIncrease: 0,
        avgInterestIncrease: 0,
        conversionRate: 0,
        roiByPlan: [],
        topPerformingBoostedProperties: [],
      };
    }

    // Calculate average views and interest increase
    let totalViewsIncrease = 0;
    let totalInterestIncrease = 0;
    let validCount = 0;

    boostedProperties.forEach((boosting) => {
      if (boosting.property.propertyAnalytics) {
        totalViewsIncrease += boosting.property.propertyAnalytics.views;
        totalInterestIncrease += boosting.property.propertyAnalytics.interested;
        validCount++;
      }
    });

    const avgViewsIncrease =
      validCount > 0 ? totalViewsIncrease / validCount : 0;
    const avgInterestIncrease =
      validCount > 0 ? totalInterestIncrease / validCount : 0;

    // Calculate conversion rate (interested to sale)
    const propertiesWithInterest = boostedProperties.filter(
      (p) => p.property.propertyAnalytics?.interested > 0,
    );

    const propertiesWithSales = boostedProperties.filter(
      (p) => p.property.propertySale !== null,
    );

    const conversionRate =
      propertiesWithInterest.length > 0
        ? (propertiesWithSales.length / propertiesWithInterest.length) * 100
        : 0;

    // ROI by plan
    const roiByPlan = this.calculateROIByPlan(boostedProperties);

    // Top performing boosted properties
    const topPerformingBoostedProperties = boostedProperties
      .map((boosting) => ({
        propertyId: boosting.propertyId,
        name: boosting.property.name,
        viewsIncrease: boosting.property.propertyAnalytics?.views || 0,
        interestIncrease: boosting.property.propertyAnalytics?.interested || 0,
        roi: this.calculatePropertyROI(boosting),
      }))
      .sort((a, b) => b.roi - a.roi)
      .slice(0, 5);

    return {
      totalBoostedProperties: boostedProperties.length,
      avgViewsIncrease,
      avgInterestIncrease,
      conversionRate,
      roiByPlan,
      topPerformingBoostedProperties,
    };
  }

  private calculateROIByPlan(boostedProperties: any[]) {
    // Group by plan
    const plans = {};

    boostedProperties.forEach((boosting) => {
      const planName = boosting.propertyBoostingPlan.name;
      if (!plans[planName]) {
        plans[planName] = {
          properties: [],
          totalCost: 0,
        };
      }

      plans[planName].properties.push(boosting);
      plans[planName].totalCost += boosting.propertyBoostingPlan.price;
    });

    // Calculate metrics for each plan
    return Object.entries(plans).map(([plan, data]: [string, any]) => {
      const properties = data.properties;
      const totalCost = data.totalCost;

      // Calculate total views and interest
      const totalViews = properties.reduce(
        (sum, p) => sum + (p.property.propertyAnalytics?.views || 0),
        0,
      );
      const totalInterest = properties.reduce(
        (sum, p) => sum + (p.property.propertyAnalytics?.interested || 0),
        0,
      );

      // Calculate sales from boosted properties
      const sales = properties.filter((p) => p.property.propertySale !== null);
      const totalSalesValue = sales.reduce(
        (sum, p) => sum + (p.property.propertySale?.price || 0),
        0,
      );

      // Calculate ROI (simplified as sales value / cost)
      const roi = totalCost > 0 ? (totalSalesValue / totalCost) * 100 : 0;

      return {
        plan: plan as 'BASIC' | 'POPULAR' | 'PREMIUM' | 'MAX',
        propertiesCount: properties.length,
        avgViewsIncrease: totalViews / properties.length,
        conversionRate:
          properties.length > 0 && totalInterest > 0
            ? (sales.length / totalInterest) * 100
            : 0,
        roi,
      };
    });
  }

  private calculatePropertyROI(boosting: any) {
    // Simplified ROI calculation: (sales value / boosting cost) * 100
    const cost = boosting.propertyBoostingPlan.price;
    const saleValue = boosting.property.propertySale?.price || 0;

    return cost > 0 ? (saleValue / cost) * 100 : 0;
  }
}
