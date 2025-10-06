import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';
// Fields for basic filtering
export const brokerScheduleFilterFields = [];

// Fields for top-level search
export const brokerScheduleSearchFields = [];

// Nested filtering config
export const brokerScheduleNestedFilters: NestedFilter[] = [
  // { key: "user", searchOption: "search", queryFields: ["name"] },
];

// Range-based filtering config
export const brokerScheduleRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
];

// Prisma include configuration
export const brokerScheduleInclude: Prisma.BrokerScheduleInclude = {
  broker: {
    include: {
      user: {
        select: {
          email: true,
          avatar: true,
          role: true,
          contactNo: true,
          lang: true,
          status: true,
        },
      },
    },
  },
};
