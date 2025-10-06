import { NestedFilter, rangeFilteringPrams } from '@/utils/queryBuilderIsrafil';
import { Prisma } from '@prisma/client';

// Fields for basic filtering
export const roomFilterFields = [];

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
          admin: {
            select: {
              fullName: true,
            },
          },
          customer: {
            select: {
              fullName: true,
            },
          },
        },
      },
    },
  },
};

export type RoomWithInclude = Prisma.RoomGetPayload<{
  include: typeof roomInclude;
}>;

const dat = {
  // rest room data
  participantProfile: { userId: '', photo: '', fullnName: '' },
};
