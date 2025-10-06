import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';
// Fields for basic filtering
export const brokerFirmSubscriptionFilterFields = [];

// Fields for top-level search
export const brokerFirmSubscriptionSearchFields = [];

// Nested filtering config
export const brokerFirmSubscriptionNestedFilters: NestedFilter[] = [
  // { key: "user", searchOption: "search", queryFields: ["name"] },
];

// Range-based filtering config
export const brokerFirmSubscriptionRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
];

// Prisma include configuration
export const brokerFirmSubscriptionInclude: Prisma.BrokerFirmSubscriptionInclude =
  {
    brokerFirm: true,
    brokerFirmSubscriptionPlan: {
      select: { status: true, price: true, name: true, planName: true },
    },
  };
