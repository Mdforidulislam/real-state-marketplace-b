// Market Intelligence DTOs for Broker Firms
import { PropertyStatus, HousingType } from '@prisma/client';

// Property Performance
export class PropertyPerformance {
  totalProperties: number;
  activeListings: number;
  avgDaysOnMarket: number;
  priceToDaysRatio: number;
  statusDistribution: Record<PropertyStatus, number>;
  topPerformingProperties: {
    propertyId: string;
    name: string;
    views: number;
    interestedCount: number;
    daysOnMarket: number;
    price: number;
    status: PropertyStatus;
    boostingActive: boolean;
  }[];
  performanceByType: {
    type: HousingType;
    avgDaysOnMarket: number;
    avgPrice: number;
    saleRate: number;
  }[];
}

// Pricing Intelligence
export class PricingIntelligence {
  avgPrice: number;
  priceDistribution: {
    range: string;
    count: number;
    percentage: number;
    avgDaysOnMarket: number;
  }[];
  priceToPerformance: {
    priceRange: string;
    avgDaysOnMarket: number;
    saleRate: number;
    viewsPerProperty: number;
  }[];
  optimalPricingRecommendation: {
    currentAvgPrice: number;
    recommendedPriceRange: string;
    expectedImpact: string;
  };
  competitivePositioning: {
    firmPosition: number; // 1-100 percentile
    avgPriceDifference: number;
    premiumPropertiesCount: number;
  };
}

// Document & Template Usage
export class DocumentIntelligence {
  avgDocumentsPerProperty: number;
  mostUsedDocuments: {
    documentType: string;
    count: number;
    usageRate: number;
  }[];
  templateUsage: {
    totalTemplates: number;
    avgPerProperty: number;
    mostUsedTemplates: {
      templateId: string;
      name: string;
      usageCount: number;
      favoriteCount: number;
    }[];
  };
  processBottlenecks: {
    stage: string;
    avgCompletionTime: number;
    bottleneckScore: number;
  }[];
}
