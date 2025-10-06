import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';
// Fields for basic filtering
export const propertySubscriptionPlanPriceFilterFields = [
  `propertySubscriptionPlanId`,
];

// Fields for top-level search
export const propertySubscriptionPlanPriceSearchFields = [];

// Nested filtering config
export const propertySubscriptionPlanPriceNestedFilters: NestedFilter[] = [
  // { key: "user", searchOption: "search", queryFields: ["name"] },
];

// Range-based filtering config
export const propertySubscriptionPlanPriceRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
];

// Prisma include configuration
export const propertySubscriptionPlanPriceInclude: Prisma.PropertySubscriptionPlanPriceInclude =
  {};
export const propertySubscriptionPlanPriceOmit: Prisma.PropertySubscriptionPlanPriceOmit =
  { stripePriceId: true };
