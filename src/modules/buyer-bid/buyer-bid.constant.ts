import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';
// Fields for basic filtering
export const buyerBidFilterFields: (keyof Prisma.BuyerBidFieldRefs)[] = [];

// Fields for top-level search
export const buyerBidSearchFields: (keyof Prisma.BuyerBidFieldRefs)[] = [];

// Nested filtering config
export const buyerBidNestedFilters: NestedFilter[] = [
  // { key: "user", searchOption: "search", queryFields: ["name"] },
];

// Range-based filtering config
export const buyerBidRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
];

// Prisma include configuration
export const buyerBidInclude: Prisma.BuyerBidInclude = {};
