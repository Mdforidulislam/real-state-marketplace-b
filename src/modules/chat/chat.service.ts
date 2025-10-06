import { HttpStatus, Injectable } from '@nestjs/common';
import { UpdateChatDto } from './dto/update-chat.dto';
import { PrismaService } from '@/helper/prisma.service';
import { Request } from 'express';
import {
  chatFilterFields,
  chatInclude,
  chatNestedFilters,
  chatSearchFields,
  roomFilterFields,
  roomNestedFilters,
  roomRangeFilter,
  roomSearchFields,
  roomInclude,
} from './chat.constant';
import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import { ApiError } from '@/utils/api_error';
import { Prisma } from '@prisma/client';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async findAllRooms(req: Request) {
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
      .include({ ...roomInclude })
      .fields()
      .filterByRange(roomRangeFilter)
      .populate(populateFields)
      .rawFilter(rawFilter)
      .execute();

    const meta = await queryBuilder.countTotal();

    // Now fetch unread counts per room
    const roomIds = result.map((room: any) => room.id);

    const unreadCounts = await this.prisma.chat.groupBy({
      by: ['roomId'],
      where: {
        roomId: { in: roomIds },
        isRead: false,
        senderId: { not: user.id },
      },
      _count: { id: true },
    });

    const unreadMap = unreadCounts.reduce(
      (acc, item) => {
        acc[item.roomId] = item._count.id;
        return acc;
      },
      {} as Record<string, number>,
    );

    const finalresult = result.map(({ participants, ...item }: any) => {
      return {
        ...item,
        unReadCount: unreadMap[item.id] || 0,
        participants,
      };
    });

    return { meta, data: finalresult };
  }

  async findAll(req: Request) {
    const query = req.query;
    const user: any = req?.user;
    // normalize query params
    const senderId = (
      await this.prisma.user.findUnique({
        where: { id: user.id as string },
      })
    )?.id;

    let isUserExistsInRoom;

    if (query?.roomId) {
      isUserExistsInRoom = await this.prisma.roomUser.findFirst({
        where: { userId: senderId, roomId: query?.roomId as string },
      });

      if (!isUserExistsInRoom) {
        throw new ApiError(HttpStatus.NOT_FOUND, `user room not found`);
      }
    }

    const isRoomExists = await this.prisma.room.findUnique({
      where: { id: isUserExistsInRoom?.roomId },
    });

    if (!isRoomExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `room not found`);
    }

    const populateFields = (query.populate as string)
      ? (query.populate as string)
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const queryBuilder = new QueryBuilderIsrafil(query, this.prisma.chat);

    const result = await queryBuilder
      .filter(chatFilterFields)
      .search(chatSearchFields)
      .nestedFilter(chatNestedFilters)
      .sort()
      .paginate()
      .fields()
      .include(chatInclude)
      .rawFilter({
        roomId: query?.roomId,
      })
      .populate(populateFields)
      .execute();

    const meta = await queryBuilder.countTotal();
    return { meta, data: result };
  }

  async findOne(id: string) {
    return await this.prisma.chat.findUnique({
      where: { id },
    });
  }

  async update(id: string, updateChatDto: UpdateChatDto) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'chat not found with this id:' + id,
      );
    }
    return await this.prisma.chat.update({
      where: { id },
      data: updateChatDto,
    });
  }

  async remove(id: string) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'chat not found with this id:' + id,
      );
    }
    return await this.prisma.chat.delete({
      where: { id },
    });
  }
}
