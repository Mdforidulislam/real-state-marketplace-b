import { PrismaService } from '@/helper/prisma.service';
import { ApiError } from '@/utils/api_error';
import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma, RoomType } from '@prisma/client';
import {
  roomFilterFields,
  roomInclude,
  roomNestedFilters,
  roomRangeFilter,
  roomSearchFields,
} from './room.constant';
import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import { Request } from 'express';

@Injectable()
export class RoomService {
  constructor(private prisma: PrismaService) {}

  async createOrGetPrivateRoom(user: any, receiverId: string) {
    // Prevent self-room creation
    if (user.id === receiverId) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        'Cannot create private room with yourself',
      );
    }

    // Check user existence
    const isUserExists = await this.prisma.user.findUnique({
      where: { id: user.id },
    });

    if (!isUserExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'User not found');
    }

    const room = await this.prisma.room.findFirst({
      where: {
        type: RoomType.PRIVATE,
        participants: {
          every: {
            userId: { in: [user.id, receiverId] },
          },
        },
      },
      include: {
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
      },
    });

    if (!room) {
      return await this.prisma.room.create({
        data: {
          type: RoomType.PRIVATE,
          creatorId: user.id,
          participants: {
            create: [{ userId: user.id }, { userId: receiverId }],
          },
        },
        include: {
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
        },
      });
    }

    return room;
  }

  async findAll(req: Request) {
    const user = req.user as any;
    const query = req.query as Record<string, string>;
    const populateFields = query.populate
      ? query.populate
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const rawFilter: Prisma.RoomWhereInput = {
      OR: [{ participants: { some: { userId: user.id } } }],
    };

    const queryBuilder = new QueryBuilderIsrafil(query, this.prisma.room);
    const result = await queryBuilder

      .filter(roomFilterFields)
      .search(roomSearchFields)
      .nestedFilter(roomNestedFilters)
      .sort()
      .paginate()
      .include(roomInclude)
      .fields()
      .filterByRange(roomRangeFilter)
      .populate(populateFields)
      .rawFilter(rawFilter)
      .execute();

    const meta = await queryBuilder.countTotal();

    const finalresult = result.map(({ participants, ...item }) => {
      const { customer, admin, employee, ...data } = participants.find(
        (elem) => elem.userId !== user.id,
      ).user;
      return {
        ...item,
        user:
          (customer && { ...customer, ...data }) ||
          (admin && { ...admin, ...data, firstName: admin?.fullName || '' }) ||
          (employee && { ...employee, ...data }),
      };
    });

    return { meta, data: finalresult };
  }

  async findOne(id: string) {
    const isRoomExists = await this.prisma.room
      .findUnique({
        where: { id },
        include: {
          participants: {
            include: {
              room: true,
              user: true,
            },
          },
        },
      })
      .catch(() => null);

    if (!isRoomExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Room Not Found');
    }

    return isRoomExists;
  }

  async remove(id: string) {
    const isRoomExists = await this.prisma.room.findUnique({
      where: { id },
    });

    if (!isRoomExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Room Not Found');
    }

    return await this.prisma.room.delete({
      where: { id },
    });
  }
}
