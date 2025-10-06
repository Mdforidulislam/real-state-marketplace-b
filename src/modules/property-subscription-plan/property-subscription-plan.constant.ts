import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';
// Fields for basic filtering
export const propertySubscriptionPlanFilterFields = [];

// Fields for top-level search
export const propertySubscriptionPlanSearchFields = [];

// Nested filtering config
export const propertySubscriptionPlanNestedFilters: NestedFilter[] = [
  // { key: "user", searchOption: "search", queryFields: ["name"] },
];

// Range-based filtering config
export const propertySubscriptionPlanRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
];

// Prisma include configuration
export const propertySubscriptionPlanInclude: Prisma.PropertySubscriptionPlanInclude =
  {
    prices: { omit: { stripePriceId: true } },
  };
