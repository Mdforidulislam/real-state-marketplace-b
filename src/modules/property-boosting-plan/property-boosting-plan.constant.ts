import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';
// Fields for basic filtering
export const propertyBoostingPlanFilterFields = [];

// Fields for top-level search
export const propertyBoostingPlanSearchFields = [];

// Nested filtering config
export const propertyBoostingPlanNestedFilters: NestedFilter[] = [
  // { key: "user", searchOption: "search", queryFields: ["name"] },
];

// Range-based filtering config
export const propertyBoostingPlanRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
];

// Prisma include configuration
export const propertyBoostingPlanInclude: Prisma.PropertyBoostingPlanInclude =
  {};
// Prisma include configuration
export const propertyBoostingPlanExclude: Prisma.PropertyBoostingPlanOmit = {
  stripePriceId: true,
};
