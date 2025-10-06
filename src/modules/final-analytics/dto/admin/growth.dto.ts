import {
  PropertyStatus,
  BrokerBidStatus,
  HousingType,
  PlanName,
} from '@prisma/client';

// Active Users & Firms
export class ActiveUsers {
  totalActiveFirms: number;
  activeFirmsChange: number;
  activeFirmsTrend: {
    date: Date;
    count: number;
  }[];
  activeUsers: number;
}

// Property Listing Metrics
export class PropertyMetrics {
  totalListings: number;
  newListingsToday: number;
  newListingsWeek: number;
  statusDistribution: Record<PropertyStatus, number>;
  averageDaysOnMarket: number;
  averagePrice: number;
  byHousingType: Record<HousingType, number>;
}

// Marketplace Efficiency
export class MarketplaceEfficiency {
  totalBids: number;
  bidConversionRate: number;
  avgBidToSaleTime: number;
  bidStatusDistribution: Record<BrokerBidStatus, number>;
  bookingFulfillmentRate: number;
  avgBookingDuration: number;
}

// Feature Adoption
export class FeatureAdoption {
  templateUsage: {
    totalTemplates: number;
    averagePerFirm: number;
    topTemplates: {
      id: string;
      name: string;
      usageCount: number;
    }[];
  };
  boostingAdoption: {
    totalBoostedProperties: number;
    adoptionRate: number;
    avgBoostingDuration: number;
    planDistribution: Record<PlanName, number>;
  };
  documentUsage: {
    averageDocumentsPerProperty: number;
    mostCommonDocumentTypes: Record<string, number>;
  };
}
