import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateBookingDto } from './dto/create-booking.dto';
import { PrismaService } from '@/helper/prisma.service';
import { ApiError } from '@/utils/api_error';
import { Request } from 'express';
import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import {
  bookingScheduleFilterFields,
  bookingScheduleInclude,
  bookingScheduleNestedFilters,
  bookingScheduleSearchFields,
} from './booking.constant';
import { UpdateBookingDto } from './dto/update-booking.dto';

@Injectable()
export class BookingService {
  constructor(private readonly prisma: PrismaService) {}

  async create(user: any, dto: CreateBookingDto) {
    const isCustomerExists = await this.prisma.customer.findUnique({
      where: { userId: user?.id },
    });

    if (!isCustomerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `customer not found`);
    }

    const isPropertyExists = await this.prisma.property.findUnique({
      where: { id: dto?.propertyId },
    });

    if (!isPropertyExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `property not found`);
    }

    const startTime = new Date(dto.startTime);
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

    const targetDate = new Date(startTime);
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const schedules = await this.prisma.brokerSchedule.findMany({
      where: {
        brokerId: isPropertyExists?.brokerId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    if (!schedules.length) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        `Broker has no schedule for this day`,
      );
    }

    const validSlots = [];
    for (const schedule of schedules) {
      const scheduleStart = new Date(schedule.startTime);
      const scheduleEnd = new Date(schedule.endTime);

      if (scheduleStart > endOfDay || scheduleEnd < startOfDay) {
        continue;
      }

      let current = new Date(scheduleStart);
      while (current < scheduleEnd) {
        const slotStart = new Date(current);
        const slotEnd = new Date(current.getTime() + 2 * 60 * 60 * 1000);

        if (slotEnd <= scheduleEnd && slotStart <= endOfDay) {
          validSlots.push({ start: slotStart, end: slotEnd });
        }
        current = slotEnd;
      }
    }

    const isValidSlot = validSlots.some(
      (slot) =>
        slot.start.getTime() === startTime.getTime() &&
        slot.end.getTime() === endTime.getTime(),
    );

    if (!isValidSlot) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        `This time is outside broker's available slots`,
      );
    }

    const brokerConflict = await this.prisma.booking.findFirst({
      where: {
        brokerId: isPropertyExists?.brokerId,
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (brokerConflict) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        `Broker is unavailable from ${startTime.toISOString()} to ${endTime.toISOString()}`,
      );
    }

    const sellerConflict = await this.prisma.booking.findFirst({
      where: {
        sellerId: isPropertyExists?.sellerId,
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (sellerConflict) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        `Seller is unavailable from ${startTime.toISOString()} to ${endTime.toISOString()}`,
      );
    }

    const buyerConflict = await this.prisma.booking.findFirst({
      where: {
        buyerId: isCustomerExists?.id,
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (buyerConflict) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        `Buyer is unavailable from ${startTime.toISOString()} to ${endTime.toISOString()}`,
      );
    }

    return this.prisma.booking.create({
      data: {
        brokerId: isPropertyExists?.brokerId,
        sellerId: isPropertyExists?.sellerId,
        brokerFirmId: isPropertyExists?.brokerFirmId,
        propertyId: isPropertyExists?.id,
        buyerId: isCustomerExists?.id,
        startTime,
        endTime,
        name: dto.name,
        contactNo: dto.contactNo,
        email: dto.email,
        location: dto.location,
        notes: dto.notes ?? '',
        meetingType: dto.meetingType ?? 'VIEWING',
      },
    });
  }

  async findAll(req: Request) {
    const query: any = req.query;
    const populateFields = (query.populate as string)
      ? (query.populate as string)
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const queryBuilder = new QueryBuilderIsrafil(query, this.prisma.booking);

    const result = await queryBuilder
      .filter(bookingScheduleFilterFields)
      .search(bookingScheduleSearchFields)
      .nestedFilter(bookingScheduleNestedFilters)
      .sort()
      .paginate()
      .fields()
      .include(bookingScheduleInclude)
      .rawFilter({
        startTime: {
          gte: new Date().setHours(0, 0, 0, 0),
        },
      })
      .populate(populateFields)
      .execute();

    const meta = await queryBuilder.countTotal();
    return { meta, data: result };
  }

  async findOne(id: string) {
    return await this.prisma.booking.findUnique({
      where: { id },
      include: {
        broker: true,
        brokerFirm: true,
        seller: true,
        buyer: true,
        property: true,
      },
    });
  }

  async update(id: string, user: any, dto: UpdateBookingDto) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });

    if (!booking) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Booking not found');
    }

    const isCustomerExists = await this.prisma.customer.findUnique({
      where: { userId: user?.id },
    });
    if (!isCustomerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `customer not found`);
    }

    if (booking.buyerId !== isCustomerExists.id) {
      throw new ApiError(HttpStatus.FORBIDDEN, `You can't update this booking`);
    }

    let startTime = booking.startTime;
    let endTime = booking.endTime;

    if (dto.startTime) {
      startTime = new Date(dto.startTime);
      endTime = new Date(
        startTime.getTime() + (dto.duration ?? 120) * 60 * 1000,
      );

      const targetDate = new Date(startTime);
      const startOfDay = new Date(targetDate);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(targetDate);
      endOfDay.setHours(23, 59, 59, 999);

      const schedules = await this.prisma.brokerSchedule.findMany({
        where: {
          brokerId: booking.brokerId,
          date: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      });

      if (!schedules.length) {
        throw new ApiError(
          HttpStatus.BAD_REQUEST,
          `Broker has no schedule for this day`,
        );
      }

      const validSlots = [];
      for (const schedule of schedules) {
        const scheduleStart = new Date(schedule.startTime);
        const scheduleEnd = new Date(schedule.endTime);

        if (scheduleStart > endOfDay || scheduleEnd < startOfDay) {
          continue;
        }

        let current = new Date(scheduleStart);
        while (current < scheduleEnd) {
          const slotStart = new Date(current);
          const slotEnd = new Date(
            current.getTime() + (dto.duration ?? 120) * 60 * 1000,
          );

          if (slotEnd <= scheduleEnd && slotStart <= endOfDay) {
            validSlots.push({ start: slotStart, end: slotEnd });
          }
          current = slotEnd;
        }
      }

      const isValidSlot = validSlots.some(
        (slot) =>
          slot.start.getTime() === startTime.getTime() &&
          slot.end.getTime() === endTime.getTime(),
      );

      if (!isValidSlot) {
        throw new ApiError(
          HttpStatus.BAD_REQUEST,
          `This time is outside broker's available slots`,
        );
      }

      const conflict = await this.prisma.booking.findFirst({
        where: {
          id: { not: booking.id },
          OR: [
            { brokerId: booking.brokerId },
            { sellerId: booking.sellerId },
            { buyerId: booking.buyerId },
          ],
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
      });

      if (conflict) {
        throw new ApiError(
          HttpStatus.BAD_REQUEST,
          `This time slot is already booked`,
        );
      }
    }

    return this.prisma.booking.update({
      where: { id },
      data: {
        startTime,
        endTime,
        duration: dto.duration ?? booking.duration,
        name: dto.name ?? booking.name,
        contactNo: dto.contactNo ?? booking.contactNo,
        email: dto.email ?? booking.email,
        location: dto.location ?? booking.location,
        notes: dto.notes ?? booking.notes,
        meetingType: dto.meetingType ?? booking.meetingType,
      },
    });
  }

  async remove(id: string) {
    return await this.prisma.booking.delete({
      where: {
        id,
      },
    });
  }
}
