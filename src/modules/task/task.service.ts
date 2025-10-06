import { PrismaService } from '@/helper/prisma.service';
import { IGenericResponse } from '@/interface/common';
import { ApiError } from '@/utils/api_error';
import QueryBuilder from '@/utils/query_builder';
import { BadRequestException, HttpStatus, Injectable } from '@nestjs/common';
import { Broker, BrokerFirm, Role, Task } from '@prisma/client';
import { CreateTaskDto } from './dto/create-task.dto';
import { PrismaHelperService } from '@/utils/is_existance';

@Injectable()
export class TaskService {
  constructor(
    private prisma: PrismaService,
    private helper: PrismaHelperService,
  ) {}

  async create(data: CreateTaskDto, user: any) {
    let isBrokerExists: Broker | BrokerFirm;

    if (user?.role === Role.BROKER) {
      isBrokerExists = await this.prisma.brokerFirm.findUnique({
        where: {
          userId: user?.id,
        },
      });
    }
    {
      isBrokerExists = await this.prisma.broker.findUnique({
        where: {
          userId: user?.id,
        },
      });
    }

    if (!isBrokerExists?.id) {
      throw new BadRequestException('Broker not found for the logged-in user.');
    }

    const newData = {
      ...data,
      ...(user?.role === Role.BROKER_FIRM && {
        assignedById: isBrokerExists?.id,
      }),
    };
    return this.prisma.task.create({
      data: { ...newData },
    });
  }

  async findAll(query: Record<string, any>): Promise<IGenericResponse<Task[]>> {
    const populateFields = query.populate
      ? query.populate
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const queryBuilder = new QueryBuilder(this.prisma.task, query);
    const result = await queryBuilder
      .range()
      .search(['name', 'slug'])
      .filter(['assignedById', 'assignedTo', 'status'])
      .sort()
      .paginate()
      .fields()
      .include({})
      .populate(populateFields)
      .execute();

    const meta = await queryBuilder.countTotal();

    return { meta, data: result };
  }

  async findOne(id: string) {
    const isTaskExists = await this.prisma.task
      .findUnique({
        where: { id },
      })
      .catch(() => null);

    if (!isTaskExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Task Not Found');
    }

    return isTaskExists;
  }

  async update(id: string, data: Partial<CreateTaskDto>, user: any) {
    const broker = await this.prisma.brokerFirm.findUnique({
      where: {
        userId: user?.id,
      },
    });

    if (!broker?.id) {
      throw new BadRequestException('Broker not found for the logged-in user.');
    }

    const existingTask = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      new ApiError(HttpStatus.NOT_FOUND, 'Task Not Found');
    }

    // Optional: Check if this broker is allowed to update this task
    // For example, only allow if they created the task
    if (existingTask.assignedById !== broker.id) {
      new ApiError(
        HttpStatus.FORBIDDEN,
        'You are not allowed to update this task.',
      );
    }

    const updatedData = {
      ...data,
      assignedById: broker.id, // Reassign if needed, or remove if not necessary
    };

    return this.prisma.task.update({
      where: { id },
      data: updatedData,
    });
  }

  async remove(id: string) {
    const isTaskExists = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!isTaskExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Task Not Found');
    }

    return await this.prisma.task.delete({
      where: { id },
    });
  }
}
