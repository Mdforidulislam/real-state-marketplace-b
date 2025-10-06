import { Injectable } from '@nestjs/common';
import { CreateBrokerFirmSubscriptionPlanDto } from './dto/create-broker-firm-subscription-plan.dto';
import { UpdateBrokerFirmSubscriptionPlanDto } from './dto/update-broker-firm-subscription-plan.dto';
import { PrismaService } from '@/helper/prisma.service';

import { Request } from 'express';
import QueryBuilder from '@/utils/query_builder';
import { Prisma } from '@prisma/client';

@Injectable()
export class BrokerFirmSubscriptionPlanService {
  constructor(private prisma: PrismaService) {}
  async create(
    createBrokerFirmSubscriptionPlanDto: CreateBrokerFirmSubscriptionPlanDto,
  ) {
    return await this.prisma.brokerFirmSubscriptionPlan.create({
      data: createBrokerFirmSubscriptionPlanDto,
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

    const brokerFirmInclude: Prisma.BrokerFirmSubscriptionPlanInclude = {};
    const brokerFirmOmit: Prisma.BrokerFirmSubscriptionPlanOmit = {
      stripePriceId: true,
    };
    const queryBuilder = new QueryBuilder(
      this.prisma.brokerFirmSubscriptionPlan,
      query,
    );
    const result = await queryBuilder
      .range()
      .search([])
      .filter([], [])
      .sort()
      .paginate()
      .fields()
      .include(brokerFirmInclude)
      .omitFields(brokerFirmOmit)
      .populate(populateFields)
      .execute();

    const meta = await queryBuilder.countTotal();

    return { meta, data: result };
  }

  async findOne(id: string) {
    const result = await this.prisma.brokerFirmSubscriptionPlan.findUnique({
      where: { id },
    });

    return result;
  }

  async update(
    id: string,
    updateBrokerFirmSubscriptionPlanDto: UpdateBrokerFirmSubscriptionPlanDto,
  ) {
    return await this.prisma.brokerFirmSubscriptionPlan.update({
      where: { id },
      data: updateBrokerFirmSubscriptionPlanDto,
    });
  }

  async remove(id: string) {
    const result = await this.prisma.brokerFirmSubscriptionPlan.delete({
      where: { id },
    });

    return result;
  }
}
