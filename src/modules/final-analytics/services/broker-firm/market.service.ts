import { Injectable } from '@nestjs/common';
import {
  PropertyPerformance,
  PricingIntelligence,
  DocumentIntelligence,
} from '../../dto/broker-firm/market.dto';
import { PrismaService } from '@/helper/prisma.service';

@Injectable()
export class MarketAnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getPropertyPerformance(firmId: string): Promise<PropertyPerformance> {
    // Get all properties for this firm
    const properties = await this.prisma.property.findMany({
      where: { brokerFirmId: firmId },
      include: {
        propertyAnalytics: true,
        propertyBoostings: true,
      },
    });

    if (properties.length === 0) {
      return {
        totalProperties: 0,
        activeListings: 0,
        avgDaysOnMarket: 0,
        priceToDaysRatio: 0,
        statusDistribution: {
          FOR_SALE: 0,
          SOLD: 0,
          UPCOMING: 0,
          DRAFT: 0,
          UNDER_OFFER: 0,
          OFF_MARKET: 0,
        },
        topPerformingProperties: [],
        performanceByType: [],
      };
    }

    // Calculate basic metrics
    const totalProperties = properties.length;
    const activeListings = properties.filter(
      (p) => p.status === 'FOR_SALE' || p.status === 'UPCOMING',
    ).length;

    // Status distribution
    const statusDistribution = properties.reduce(
      (acc, p) => {
        acc[p.status] = (acc[p.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    // Calculate average days on market for sold properties
    const soldProperties = properties.filter(
      (p) => p.status === 'SOLD' && p.propertyAnalytics,
    );
    const totalDaysOnMarket = soldProperties.reduce(
      (sum, p) => sum + (p.propertyAnalytics?.daysInMarket || 0),
      0,
    );

    const avgDaysOnMarket =
      soldProperties.length > 0 ? totalDaysOnMarket / soldProperties.length : 0;

    // Price to days ratio (lower is better)
    const totalListedPrice = properties.reduce((sum, p) => sum + p.price, 0);
    const priceToDaysRatio =
      totalListedPrice > 0
        ? avgDaysOnMarket / (totalListedPrice / totalProperties)
        : 0;

    // Top performing properties (by views and interest)
    const topPerformingProperties = properties
      .map((property) => ({
        propertyId: property.id,
        name: property.name,
        views: property.propertyAnalytics?.views || 0,
        interestedCount: property.propertyAnalytics?.interested || 0,
        daysOnMarket: property.propertyAnalytics?.daysInMarket || 0,
        price: property.price,
        status: property.status,
        boostingActive: property.propertyBoostings.some(
          (b) => b.status === 'ACTIVE' && b.endDate > new Date(),
        ),
      }))
      .sort((a, b) => {
        // Sort by views first, then by interest
        if (b.views !== a.views) return b.views - a.views;
        return b.interestedCount - a.interestedCount;
      })
      .slice(0, 5);

    // Performance by housing type
    const propertiesByType = properties.reduce(
      (acc, property) => {
        if (!acc[property.type]) {
          acc[property.type] = {
            count: 0,
            totalDaysOnMarket: 0,
            totalPrice: 0,
            soldCount: 0,
          };
        }

        acc[property.type].count++;
        acc[property.type].totalDaysOnMarket +=
          property.propertyAnalytics?.daysInMarket || 0;
        acc[property.type].totalPrice += property.price;

        if (property.status === 'SOLD') {
          acc[property.type].soldCount++;
        }

        return acc;
      },
      {} as Record<
        string,
        {
          count: number;
          totalDaysOnMarket: number;
          totalPrice: number;
          soldCount: number;
        }
      >,
    );

    const performanceByType = Object.entries(propertiesByType)
      .map(([type, data]) => ({
        type: type as
          | 'APARTMENT'
          | 'STUDIO'
          | 'PENTHOUSE'
          | 'DUPLEX'
          | 'TRIPLEX'
          | 'CONDOMINIUM'
          | 'VILLA'
          | 'HOUSE'
          | 'COTTAGE'
          | 'HOLIDAY_HOME'
          | 'TOWNHOUSE'
          | 'SEMI_DETACHED_HOUSE'
          | 'CHAIN_HOUSE'
          | 'FARM_HOUSE'
          | 'FOREST_PROPERTY'
          | 'BUNGALOW'
          | 'MOBILE_HOME'
          | 'TINY_HOUSE'
          | 'LOFT'
          | 'PLOT_LAND'
          | 'COMMERCIAL_PROPERTY'
          | 'NEW_PRODUCTION',
        avgDaysOnMarket: data.totalDaysOnMarket / data.count,
        avgPrice: data.totalPrice / data.count,
        saleRate: (data.soldCount / data.count) * 100,
      }))
      .sort((a, b) => a.avgDaysOnMarket - b.avgDaysOnMarket);

    return {
      totalProperties,
      activeListings,
      avgDaysOnMarket,
      priceToDaysRatio,
      statusDistribution: statusDistribution as Record<
        | 'FOR_SALE'
        | 'SOLD'
        | 'UPCOMING'
        | 'DRAFT'
        | 'UNDER_OFFER'
        | 'OFF_MARKET',
        number
      >,
      topPerformingProperties,
      performanceByType,
    };
  }

  async getPricingIntelligence(firmId: string): Promise<PricingIntelligence> {
    // Get all properties for this firm
    const properties = await this.prisma.property.findMany({
      where: { brokerFirmId: firmId },
      include: {
        propertyAnalytics: true,
      },
    });

    if (properties.length === 0) {
      return {
        avgPrice: 0,
        priceDistribution: [],
        priceToPerformance: [],
        optimalPricingRecommendation: {
          currentAvgPrice: 0,
          recommendedPriceRange: 'N/A',
          expectedImpact: 'No properties available',
        },
        competitivePositioning: {
          firmPosition: 0,
          avgPriceDifference: 0,
          premiumPropertiesCount: 0,
        },
      };
    }

    // Calculate average price
    const totalValue = properties.reduce((sum, p) => sum + p.price, 0);
    const avgPrice = totalValue / properties.length;

    // Price distribution (5 ranges)
    const priceDistribution = this.calculatePriceDistribution(properties);

    // Price to performance analysis
    const priceToPerformance = this.calculatePriceToPerformance(properties);

    // Optimal pricing recommendation
    const optimalPricingRecommendation =
      this.calculateOptimalPricingRecommendation(properties);

    // Competitive positioning (compared to platform average)
    const platformProperties = await this.prisma.property.findMany();
    const platformAvgPrice =
      platformProperties.reduce((sum, p) => sum + p.price, 0) /
      platformProperties.length;

    const competitivePositioning = {
      firmPosition:
        platformAvgPrice > 0
          ? Math.min(100, Math.max(0, (avgPrice / platformAvgPrice) * 50))
          : 50,
      avgPriceDifference: avgPrice - platformAvgPrice,
      premiumPropertiesCount: properties.filter(
        (p) => p.price > platformAvgPrice * 1.2,
      ).length,
    };

    return {
      avgPrice,
      priceDistribution,
      priceToPerformance,
      optimalPricingRecommendation,
      competitivePositioning,
    };
  }

  private calculatePriceDistribution(properties: any[]) {
    if (properties.length === 0) return [];

    // Filter out null/undefined prices
    const validProperties = properties.filter(
      (p) => p.price !== null && p.price !== undefined,
    );
    if (validProperties.length === 0) return [];

    // Calculate min and max prices
    const prices = validProperties.map((p) => p.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    // Create 5 price ranges
    const rangeSize = (maxPrice - minPrice) / 5;
    const distribution = [];

    for (let i = 0; i < 5; i++) {
      const start = minPrice + i * rangeSize;
      const end = i === 4 ? maxPrice : start + rangeSize;

      const rangeProperties = validProperties.filter(
        (p) => p.price >= start && p.price <= end,
      );

      distribution.push({
        range: `$${Math.round(start)} - $${Math.round(end)}`,
        count: rangeProperties.length,
        percentage: (rangeProperties.length / validProperties.length) * 100,
        avgDaysOnMarket:
          rangeProperties
            .filter((p) => p.propertyAnalytics)
            .reduce(
              (sum, p) => sum + (p.propertyAnalytics.daysInMarket || 0),
              0,
            ) /
          Math.max(
            1,
            rangeProperties.filter((p) => p.propertyAnalytics).length,
          ),
      });
    }

    return distribution;
  }

  private calculatePriceToPerformance(properties: any[]) {
    if (properties.length === 0) return [];

    // Group properties into price ranges
    const validProperties = properties.filter(
      (p) => p.price !== null && p.price !== undefined && p.propertyAnalytics,
    );

    if (validProperties.length === 0) return [];

    const minPrice = Math.min(...validProperties.map((p) => p.price));
    const maxPrice = Math.max(...validProperties.map((p) => p.price));
    const rangeSize = (maxPrice - minPrice) / 5;

    const performanceByRange = [];

    for (let i = 0; i < 5; i++) {
      const start = minPrice + i * rangeSize;
      const end = i === 4 ? maxPrice : start + rangeSize;

      const rangeProperties = validProperties.filter(
        (p) => p.price >= start && p.price <= end,
      );

      if (rangeProperties.length === 0) continue;

      const avgDaysOnMarket =
        rangeProperties.reduce(
          (sum, p) => sum + (p.propertyAnalytics.daysInMarket || 0),
          0,
        ) / rangeProperties.length;

      const saleRate =
        (rangeProperties.filter((p) => p.status === 'SOLD').length /
          rangeProperties.length) *
        100;

      const viewsPerProperty =
        rangeProperties.reduce(
          (sum, p) => sum + (p.propertyAnalytics.views || 0),
          0,
        ) / rangeProperties.length;

      performanceByRange.push({
        priceRange: `$${Math.round(start)} - $${Math.round(end)}`,
        avgDaysOnMarket,
        saleRate,
        viewsPerProperty,
      });
    }

    return performanceByRange;
  }

  private calculateOptimalPricingRecommendation(properties: any[]) {
    if (properties.length === 0) {
      return {
        currentAvgPrice: 0,
        recommendedPriceRange: 'N/A',
        expectedImpact: 'No properties available',
      };
    }

    // Analyze price-performance relationship
    const validProperties = properties.filter(
      (p) =>
        p.price &&
        p.propertyAnalytics &&
        p.propertyAnalytics.daysInMarket !== undefined,
    );

    if (validProperties.length < 5) {
      return {
        currentAvgPrice:
          properties.reduce((sum, p) => sum + p.price, 0) / properties.length,
        recommendedPriceRange: 'Insufficient data',
        expectedImpact: 'More properties needed for accurate recommendation',
      };
    }

    // Calculate price elasticity (simplified)
    let totalElasticity = 0;
    let validElasticityCount = 0;

    for (let i = 0; i < validProperties.length; i++) {
      for (let j = i + 1; j < validProperties.length; j++) {
        const priceDiff = validProperties[j].price - validProperties[i].price;
        const daysDiff =
          validProperties[i].propertyAnalytics.daysInMarket -
          validProperties[j].propertyAnalytics.daysInMarket;

        if (priceDiff !== 0) {
          const elasticity = daysDiff / priceDiff;
          totalElasticity += elasticity;
          validElasticityCount++;
        }
      }
    }

    const avgElasticity =
      validElasticityCount > 0 ? totalElasticity / validElasticityCount : 0;
    const currentAvgPrice =
      properties.reduce((sum, p) => sum + p.price, 0) / properties.length;

    // Generate recommendation
    if (avgElasticity > 0) {
      // Positive elasticity means higher price = faster sale (luxury market)
      return {
        currentAvgPrice,
        recommendedPriceRange: `$${Math.round(currentAvgPrice * 1.1)} - $${Math.round(currentAvgPrice * 1.25)}`,
        expectedImpact: 'Increase price to position as premium property',
      };
    } else if (avgElasticity < 0) {
      // Negative elasticity means lower price = faster sale (standard market)
      return {
        currentAvgPrice,
        recommendedPriceRange: `$${Math.round(currentAvgPrice * 0.85)} - $${Math.round(currentAvgPrice * 0.95)}`,
        expectedImpact:
          'Slight price reduction could significantly reduce days on market',
      };
    } else {
      return {
        currentAvgPrice,
        recommendedPriceRange: `$${Math.round(currentAvgPrice * 0.95)} - $${Math.round(currentAvgPrice * 1.05)}`,
        expectedImpact: 'Current pricing appears optimal',
      };
    }
  }

  async getDocumentIntelligence(firmId: string): Promise<DocumentIntelligence> {
    // Get all properties for this firm
    const properties = await this.prisma.property.findMany({
      where: { brokerFirmId: firmId },
      include: {
        propertyDocuments: true,
      },
    });

    if (properties.length === 0) {
      return {
        avgDocumentsPerProperty: 0,
        mostUsedDocuments: [],
        templateUsage: {
          totalTemplates: 0,
          avgPerProperty: 0,
          mostUsedTemplates: [],
        },
        processBottlenecks: [],
      };
    }

    // Calculate average documents per property
    const totalDocuments = properties.reduce(
      (sum, p) => sum + p.propertyDocuments.length,
      0,
    );
    const avgDocumentsPerProperty = totalDocuments / properties.length;

    // Most used document types
    const documentTypeCount = properties
      .flatMap((p) => p.propertyDocuments)
      .reduce(
        (acc, doc) => {
          const docType = doc.name || 'Other';
          acc[docType] = (acc[docType] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      );

    const mostUsedDocuments = Object.entries(documentTypeCount)
      .map(([type, count]) => ({
        documentType: type,
        count,
        usageRate: (count / totalDocuments) * 100,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Template usage
    const templates = await this.prisma.template.findMany({
      where: { brokerFirmId: firmId },
    });

    const favouriteTemplates = await this.prisma.favouriteTemplate.findMany({
      where: { brokerFirmId: firmId },
    });

    const templateUsage = {
      totalTemplates: templates.length,
      avgPerProperty: templates.length / properties.length,
      mostUsedTemplates: templates
        .map((template) => ({
          templateId: template.id,
          name: template.name,
          usageCount: favouriteTemplates.filter(
            (ft) => ft.templateId === template.id,
          ).length,
          favoriteCount: favouriteTemplates.filter(
            (ft) => ft.templateId === template.id,
          ).length,
        }))
        .sort((a, b) => b.favoriteCount - a.favoriteCount)
        .slice(0, 5),
    };

    // Process bottlenecks (simplified - would need more data in real system)
    const processBottlenecks = [
      {
        stage: 'Listing Creation',
        avgCompletionTime: 2.5, // days
        bottleneckScore: 75, // 0-100 scale
      },
      {
        stage: 'Document Collection',
        avgCompletionTime: 5.2,
        bottleneckScore: 90,
      },
      {
        stage: 'Marketing',
        avgCompletionTime: 1.8,
        bottleneckScore: 45,
      },
      {
        stage: 'Negotiation',
        avgCompletionTime: 8.7,
        bottleneckScore: 85,
      },
    ];

    return {
      avgDocumentsPerProperty,
      mostUsedDocuments,
      templateUsage,
      processBottlenecks,
    };
  }
}
