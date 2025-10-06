import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';

// Fields for basic filtering
export const brokerFilterFields = [`role`, `status`, `lang`];

// Fields for top-level search
export const brokerSearchFields = [`username`, `email`, `contactNo`, `bankId`];

// Nested filtering config
export const brokerNestedFilters: NestedFilter[] = [
  { key: 'broker', searchOption: 'exact', queryFields: ['brokerFirmId'] },
];

// Range-based filtering config
export const brokerRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
];

// Prisma include configuration
export const brokerInclude: Prisma.BrokerInclude = {};
