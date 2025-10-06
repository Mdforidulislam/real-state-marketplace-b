import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';
// Fields for basic filtering
export const bookingScheduleFilterFields = [];

// Fields for top-level search
export const bookingScheduleSearchFields = [];

// Nested filtering config
export const bookingScheduleNestedFilters: NestedFilter[] = [
  // { key: "user", searchOption: "search", queryFields: ["name"] },
];

// Range-based filtering config
export const bookingScheduleRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
];

// Prisma include configuration
export const bookingScheduleInclude: Prisma.BookingInclude = {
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
