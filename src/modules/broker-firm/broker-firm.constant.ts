import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';

// Fields for basic filtering
export const brokderFirmFilterFields = [];

// Fields for top-level search
export const brokderFirmSearchFields = ['name', 'description', 'url'];

// Nested filtering config
export const brokderFirmNestedFilters: NestedFilter[] = [];

// Range-based filtering config
export const brokderFirmRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
];

// Prisma include configuration
export const brokderFirmInclude: Prisma.BrokerFirmInclude = {
  _count: { select: { brokers: true, propertySales: true } },
};

export const userFirmInclude: Prisma.UserInclude = {
  brokerFirm: {
    include: {
      _count: {
        select: {
          brokers: true,
          propertySales: true,
        },
      },
      brokerFirmSubscription: true,
      brokers: true,
    },
  },
};
