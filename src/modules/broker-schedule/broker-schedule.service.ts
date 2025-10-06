import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateBrokerScheduleDto } from './dto/create-broker-schedule.dto';
import { UpdateBrokerScheduleDto } from './dto/update-broker-schedule.dto';
import { PrismaService } from '@/helper/prisma.service';
import { Request } from 'express';
import {
  brokerScheduleFilterFields,
  brokerScheduleInclude,
  brokerScheduleNestedFilters,
  brokerScheduleSearchFields,
} from './broker-schedule.constant';
import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import { ApiError } from '@/utils/api_error';

@Injectable()
export class BrokerScheduleService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateBrokerScheduleDto) {
    if (!dto.date) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        'Date is required for one-time schedules',
      );
    }

    const date = new Date(dto.date);
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);

    if (date.getTimezoneOffset() !== startTime.getTimezoneOffset()) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        'All date/time values must be in the same time zone',
      );
    }

    if (endTime <= startTime) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        'endTime must be after startTime',
      );
    }

    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setDate(date.getDate() + 1));

    const conflict = await this.prisma.brokerSchedule.findFirst({
      where: {
        brokerId: dto.brokerId,
        date: {
          gte: startOfDay,
          lt: endOfDay,
        },
        OR: [
          {
            startTime: { lt: endTime },
            endTime: { gt: startTime },
          },
        ],
      },
    });

    if (conflict) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        `Schedule conflicts with existing slot (${conflict.startTime.toISOString()} - ${conflict.endTime.toISOString()})`,
      );
    }

    return this.prisma.brokerSchedule.create({
      data: {
        brokerId: dto.brokerId,
        date: startOfDay,
        startTime,
        endTime,
      },
    });
  }

  async update(id: string, dto: UpdateBrokerScheduleDto) {
    const existing = await this.prisma.brokerSchedule.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Schedule not found');
    }

    if (!dto.date) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        'Date is required for one-time schedules',
      );
    }

    const date = new Date(dto.date);
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);

    if (date.getTimezoneOffset() !== startTime.getTimezoneOffset()) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        'All date/time values must be in the same time zone',
      );
    }

    if (endTime <= startTime) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        'endTime must be after startTime',
      );
    }

    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setDate(date.getDate() + 1));

    const conflict = await this.prisma.brokerSchedule.findFirst({
      where: {
        brokerId: dto.brokerId,
        id: { not: id },
        date: {
          gte: startOfDay,
          lt: endOfDay,
        },
        OR: [
          {
            startTime: { lt: endTime },
            endTime: { gt: startTime },
          },
        ],
      },
    });

    if (conflict) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        `Schedule conflicts with existing slot (${conflict.startTime.toISOString()} - ${conflict.endTime.toISOString()})`,
      );
    }

    return this.prisma.brokerSchedule.update({
      where: { id },
      data: {
        brokerId: dto.brokerId,
        date: startOfDay,
        startTime,
        endTime,
      },
    });
  }

  /**
   * Gets available booking slots for a specific date
   *
   * Industry Standard Notes:
   * - Handles time zone conversion at the application layer
   * - Uses true time overlap detection (not just date-based)
   * - Normalizes all times to the target date
   * - Properly handles schedules that cross midnight
   */

  // async getAvailableSlots(brokerId: string, date: string) {
  //   const targetDate = new Date(date);

  //   const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
  //   const endOfDay = new Date(targetDate.setDate(targetDate.getDate() + 1));

  //   // ✅ GET SCHEDULES: Only for this specific date (no recurring logic)
  //   const schedules = await this.prisma.brokerSchedule.findMany({
  //     where: {
  //       brokerId,
  //       date: {
  //         gte: startOfDay,
  //         lt: endOfDay,
  //       },
  //     },
  //   });

  //   if (!schedules.length) {
  //     return []; // Broker not working this day
  //   }
  //   const slots: { start: Date; end: Date }[] = [];
  //   const slotDuration = 0.5 * 60 * 60 * 1000; // 2 hours

  //   // ✅ GENERATE SLOTS: Normalize schedule times to target date
  //   for (const schedule of schedules) {
  //     // Normalize schedule times to target date
  //     const scheduleStart = new Date(schedule.startTime);
  //     const scheduleEnd = new Date(schedule.endTime);
  //     console.log(`see schedules`, scheduleStart, scheduleEnd);

  //     // ✅ HANDLE MIDNIGHT CROSSOVER: Skip schedules outside target date
  //     if (scheduleStart >= endOfDay || scheduleEnd <= startOfDay) {
  //       continue;
  //     }

  //     // ✅ NORMALIZE TO TARGET DATE (critical for accuracy)
  //     const normalizedStart = new Date(
  //       targetDate.getFullYear(),
  //       targetDate.getMonth(),
  //       targetDate.getDate(),
  //       scheduleStart.getUTCHours(),
  //       scheduleStart.getUTCMinutes(),
  //       scheduleStart.getUTCSeconds(),
  //       scheduleStart.getUTCMilliseconds()
  //     );

  //     const normalizedEnd = new Date(
  //       targetDate.getFullYear(),
  //       targetDate.getMonth(),
  //       targetDate.getDate(),
  //       scheduleEnd.getUTCHours(),
  //       scheduleEnd.getUTCMinutes(),
  //       scheduleEnd.getUTCSeconds(),
  //       scheduleEnd.getUTCMilliseconds()
  //     );

  //     // ✅ GENERATE SLOTS: Only within target date
  //     let current = new Date(normalizedStart);
  //     while (current < normalizedEnd) {
  //       const slotStart = new Date(current);
  //       const slotEnd = new Date(current.getTime() + slotDuration);

  //       if (slotEnd <= normalizedEnd) {
  //         slots.push({ start: slotStart, end: slotEnd });
  //       }
  //       current = slotEnd;
  //     }
  //   }

  //   if (!slots.length) return [];

  //   // ✅ GET BOOKINGS: Only for the target date range
  //   const bookings = await this.prisma.booking.findMany({
  //     where: {
  //       brokerId,
  //       startTime: { lt: endOfDay },
  //       endTime: { gt: startOfDay },
  //     },
  //   });

  //   // ✅ FILTER AVAILABLE SLOTS: True time overlap detection
  //   const availableSlots = slots.filter(slot =>
  //     !bookings.some(booking =>
  //       booking.startTime < slot.end && booking.endTime > slot.start
  //     )
  //   );

  //   return availableSlots.map(slot => ({
  //     start: slot.start.toISOString(),
  //     end: slot.end.toISOString()
  //   }));
  // }

  async getAvailableSlots(brokerId: string, date: string) {
    const targetDate = new Date(date);

    // Get start and end of target day in the same time zone as inputs
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Get schedules for the specific date (no time zone conversion)
    const schedules = await this.prisma.brokerSchedule.findMany({
      where: {
        brokerId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    if (!schedules.length) {
      return []; // Broker not working this day
    }

    const slots: { start: Date; end: Date }[] = [];
    const slotDuration = 0.5 * 60 * 60 * 1000; // 30-minute slots

    // Generate slots using original time values (no UTC conversion)
    for (const schedule of schedules) {
      const scheduleStart = new Date(schedule.startTime);
      const scheduleEnd = new Date(schedule.endTime);

      // Skip if schedule is outside target date
      if (scheduleStart > endOfDay || scheduleEnd < startOfDay) {
        continue;
      }

      // Create slots using the actual schedule times
      let current = new Date(scheduleStart);
      while (current < scheduleEnd) {
        const slotStart = new Date(current);
        const slotEnd = new Date(current.getTime() + slotDuration);

        // Only add slots within the schedule and target date
        if (slotEnd <= scheduleEnd && slotStart <= endOfDay) {
          slots.push({
            start: slotStart,
            end: slotEnd,
          });
        }
        current = slotEnd;
      }
    }

    if (!slots.length) return [];

    // Get bookings for the same day (using same time zone)
    const bookings = await this.prisma.booking.findMany({
      where: {
        brokerId,
        startTime: { lte: endOfDay },
        endTime: { gte: startOfDay },
      },
    });

    // Filter available slots (using direct time comparison)
    const availableSlots = slots.filter(
      (slot) =>
        !bookings.some(
          (booking) =>
            booking.startTime < slot.end && booking.endTime > slot.start,
        ),
    );

    return availableSlots.map((slot) => ({
      start: slot.start.toISOString(),
      end: slot.end.toISOString(),
    }));
  }

  async findAll(req: Request) {
    const query = req.query;
    const populateFields = (query.populate as string)
      ? (query.populate as string)
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const queryBuilder = new QueryBuilderIsrafil(
      query,
      this.prisma.brokerSchedule,
    );

    const result = await queryBuilder
      .filter(brokerScheduleFilterFields)
      .search(brokerScheduleSearchFields)
      .nestedFilter(brokerScheduleNestedFilters)
      .sort()
      .paginate()
      .fields()
      .include(brokerScheduleInclude)
      .rawFilter({
        // date: {
        //   gte: new Date().setHours(0, 0, 0, 0),
        // }
      })
      .populate(populateFields)
      .execute();

    const meta = await queryBuilder.countTotal();
    return { meta, data: result };
  }

  async findOne(id: string) {
    const isBrokerScheduleExists = await this.prisma.brokerSchedule.findUnique({
      where: { id },
      include: {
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
      },
    });

    if (!isBrokerScheduleExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `broker schedule not found`);
    }

    return isBrokerScheduleExists;
  }

  async remove(id: string) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'brokerSchedule not found with this id:' + id,
      );
    }
    return await this.prisma.brokerSchedule.delete({
      where: { id },
    });
  }
}
