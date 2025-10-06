import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';
// Fields for basic filtering
export const chatFilterFields = [];

// Fields for top-level search
export const chatSearchFields = [];

// Nested filtering config
export const chatNestedFilters: NestedFilter[] = [
  // { key: "user", searchOption: "search", queryFields: ["name"] },
];

// Range-based filtering config
export const chatRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
];

// Prisma include configuration
export const chatInclude: Prisma.ChatInclude = {
  images: true,
  brokerBid: true,
};

// Fields for basic filtering
export const roomFilterFields = ['section', 'projectId'];

// Fields for top-level search
export const roomSearchFields = [];

// Nested filtering config
export const roomNestedFilters: NestedFilter[] = [];

// Range-based filtering config
export const roomRangeFilter: rangeFilteringPrams[] = [
  {
    field: 'createdAt',
    maxQueryKey: 'maxDate',
    minQueryKey: 'minDate',
    dataType: 'date',
  },
];

// Prisma include configuration
export const roomInclude: Prisma.RoomInclude = {
  participants: {
    include: {
      user: {
        select: {
          id: true,
          avatar: true,
          email: true,
          username: true,
          role: true,
        },
      },
    },
  },
  // _count: { select: { chat: { where: { isRead: false } } } },
};

export type RoomWithInclude = Prisma.RoomGetPayload<{
  include: typeof roomInclude;
}>;
