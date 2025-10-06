import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';
// Fields for basic filtering
export const propertyBoostingFilterFields = [];

// Fields for top-level search
export const propertyBoostingSearchFields = [];

// Nested filtering config
export const propertyBoostingNestedFilters: NestedFilter[] = [
  // { key: "user", searchOption: "search", queryFields: ["name"] },
];

// Range-based filtering config
export const propertyBoostingRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
];

// Prisma include configuration
export const propertyBoostingInclude: Prisma.PropertyBoostingInclude = {};
