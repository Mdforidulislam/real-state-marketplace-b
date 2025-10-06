import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';
// Fields for basic filtering
export const PropertyFilterFields: (keyof Prisma.PropertyFieldRefs)[] = [
  'status',
  'packageType',
  'type',
  'brokerFirmId',
  'brokerId',
  'sellerId',
  'buyerId',
  'facilities',
  'municipalityId',
  'areaId',
  'provinceId',
];
export const PropertySearchFields: (keyof Prisma.PropertyFieldRefs)[] = [
  'name',
];

// Fields for top-level search

// Nested filtering config
export const PropertyNestedFilters: NestedFilter[] = [
  // { key: "user", searchOption: "search", queryFields: ["name"] },
  // { key: "user", searchOption: "search", queryFields: ["name"] },
];

//   ['price', 'livingArea', 'constructionYear', 'numberOfRoom'],
// Range-based filtering config
export const PropertyRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
  {
    field: 'constructionYear',
    maxQueryKey: 'max_construction_year',
    minQueryKey: 'min_construction_year',
    dataType: 'date',
  },
  {
    field: 'price',
    maxQueryKey: 'max_price',
    minQueryKey: 'min_price',
    dataType: 'number',
  },
  {
    field: 'livingArea',
    maxQueryKey: 'max_living_area',
    minQueryKey: 'min_living_area',
    dataType: 'number',
  },
  {
    field: 'numberOfRoom',
    maxQueryKey: 'max_number_of_room',
    minQueryKey: 'min_number_of_room',
    dataType: 'number',
  },
];

// Prisma include configuration
export const PropertyInclude: Prisma.PropertyInclude = {
  files: true,
  propertyAnalytics: true,
  propertySubscription: {
    select: {
      planName: true,
      subscriptionStatus: true,
      expiresAt: true,
      propertySubscriptionPlan: true,
    },
  },

  broker: {
    include: {
      user: { select: { email: true, avatar: true, role: true, id: true } },
    },
  },
  brokerFirm: {
    include: {
      user: { select: { email: true, avatar: true, role: true } },
    },
  },

  seller: {
    include: {
      user: { select: { email: true, avatar: true, role: true } },
    },
  },
};
