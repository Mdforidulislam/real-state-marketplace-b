import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateBrokerGoalDto } from './dto/create-broker-goal.dto';
import { UpdateBrokerGoalDto } from './dto/update-broker-goal.dto';
import { PrismaService } from '@/helper/prisma.service';
import { Request } from 'express';
import QueryBuilder from '@/utils/query_builder';
import { BrokerFirm, Prisma } from '@prisma/client';
import { PrismaHelperService } from '@/utils/is_existance';
import { ApiError } from '@/utils/api_error';

@Injectable()
export class BrokerGoalService {
  constructor(
    private prisma: PrismaService,
    private helper: PrismaHelperService,
  ) {}

  async create(createBrokerGoalDto: CreateBrokerGoalDto) {
    // const brokerFirm: BrokerFirm | null =
    await this.helper.validateEntityExistence(
      'brokerFirm',
      createBrokerGoalDto?.brokerFirmId,
      `Broker Firm Not Found`,
    );

    // const broker: Broker | null = await this.helper.validateEntityExistence(
    //   'broker',
    //   createBrokerGoalDto?.brokerId,
    //   `Broker Not Found`,
    // );

    // if (brokerFirm?.id !== broker?.brokerFirmId) {
    //   throw new ApiError(
    //     HttpStatus.BAD_REQUEST,
    //     `broker not exists in this broker firm`,
    //   );
    // }

    return this.prisma.brokerGoal.create({
      data: createBrokerGoalDto,
    });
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

    const includeObj: Prisma.BrokerGoalInclude = {};
    const queryBuilder = new QueryBuilder(this.prisma.brokerGoal, query);

    const result = await queryBuilder
      .range()
      .search([])
      .filter([`status`, `priority`], [])
      .sort()
      .paginate()
      .fields()
      .include(includeObj)
      .populate(populateFields)
      .rawFilter({
        ...(query?.brokerFirmId ? { brokerFirmId: query?.brokerFirmId } : {}),
      })
      .execute();

    const meta = await queryBuilder.countTotal();
    return { meta, data: result };
  }

  async findOne(id: string) {
    const isGoalExists = await this.prisma.brokerGoal.findUnique({
      where: { id },
    });

    if (!isGoalExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `Broker Goal not found`);
    }
    return isGoalExists;
  }

  async update(id: string, updateBrokerGoalDto: UpdateBrokerGoalDto) {
    const isGoalExists = await this.prisma.brokerGoal.findUnique({
      where: { id },
    });

    if (!isGoalExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `Broker Goal not found`);
    }

    // If brokerFirmId is being updated, validate it
    if (updateBrokerGoalDto?.brokerFirmId) {
      const brokerFirm: BrokerFirm | null =
        await this.helper.validateEntityExistence(
          'brokerFirm',
          updateBrokerGoalDto.brokerFirmId,
          `Broker Firm Not Found`,
        );

      if (!brokerFirm) {
        throw new ApiError(HttpStatus.NOT_FOUND, `Broker Firm Not Found`);
      }
    }

    // if (updateBrokerGoalDto?.brokerId) {
    //   const broker: Broker | null = await this.helper.validateEntityExistence(
    //     'broker',
    //     updateBrokerGoalDto.brokerId,
    //     `Broker Not Found`,
    //   );

    //   if (!broker) {
    //     throw new ApiError(HttpStatus.NOT_FOUND, `Broker Not Found`);
    //   }

    //   const firmIdToCheck =
    //     updateBrokerGoalDto?.brokerFirmId || isGoalExists.brokerFirmId;

    //   if (broker?.brokerFirmId !== firmIdToCheck) {
    //     throw new ApiError(
    //       HttpStatus.BAD_REQUEST,
    //       `Broker does not exist in this Broker Firm`,
    //     );
    //   }
    // }

    return this.prisma.brokerGoal.update({
      where: { id },
      data: updateBrokerGoalDto,
    });
  }

  async remove(id: string) {
    const isGoalExists = await this.prisma.brokerGoal.findUnique({
      where: { id },
    });

    if (!isGoalExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `Broker Goal not found`);
    }

    return await this.prisma.brokerGoal.delete({
      where: { id },
    });
  }
}
