import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';
// Fields for basic filtering
export const propertySubscriptionFilterFields = [];

// Fields for top-level search
export const propertySubscriptionSearchFields = [];

// Nested filtering config
export const propertySubscriptionNestedFilters: NestedFilter[] = [
  // { key: "user", searchOption: "search", queryFields: ["name"] },
];

// Range-based filtering config
export const propertySubscriptionRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
];

// Prisma include configuration
export const propertySubscriptionInclude: Prisma.PropertySubscriptionInclude = {
  propertyBostings: true,
  // propertySubscriptionHistories: true,

  propertySubscriptionPlan: {
    select: { status: true, durationInDays: true, planName: true },
  },
  subscriptionPlanPrice: { select: { price: true } },

  property: { select: { name: true } },
  customer: { select: { fullName: true } },
};
