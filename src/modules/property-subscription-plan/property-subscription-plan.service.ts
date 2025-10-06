import { HttpStatus, Injectable } from '@nestjs/common';
import { CreatePropertySubscriptionPlanDto } from './dto/create-property-subscription-plan.dto';
import { UpdatePropertySubscriptionPlanDto } from './dto/update-property-subscription-plan.dto';
import { PrismaService } from '@/helper/prisma.service';
import { Request } from 'express';
import {
  propertySubscriptionPlanFilterFields,
  propertySubscriptionPlanInclude,
  propertySubscriptionPlanNestedFilters,
  propertySubscriptionPlanSearchFields,
} from './property-subscription-plan.constant';
import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import { ApiError } from '@/utils/api_error';

@Injectable()
export class PropertySubscriptionPlanService {
  constructor(private prisma: PrismaService) {}

  async create(
    createPropertySubscriptionPlanDto: CreatePropertySubscriptionPlanDto,
  ) {
    return await this.prisma.propertySubscriptionPlan.create({
      data: createPropertySubscriptionPlanDto,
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

    const queryBuilder = new QueryBuilderIsrafil(
      query,
      this.prisma.propertySubscriptionPlan,
    );

    const result = await queryBuilder

      .filter(propertySubscriptionPlanFilterFields)
      .search(propertySubscriptionPlanSearchFields)
      .nestedFilter(propertySubscriptionPlanNestedFilters)
      .sort()
      .paginate()
      .fields()
      .include(propertySubscriptionPlanInclude)
      .rawFilter({})
      .populate(populateFields)
      // .getAllQueries()
      .execute();

    const meta = await queryBuilder.countTotal();
    return { meta, data: result };
  }

  async findOne(id: string) {
    return await this.prisma.propertySubscriptionPlan.findUnique({
      where: { id },
    });
  }

  async update(
    id: string,
    updatePropertySubscriptionPlanDto: UpdatePropertySubscriptionPlanDto,
  ) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'propertySubscriptionPlan not found with this id:' + id,
      );
    }
    return await this.prisma.propertySubscriptionPlan.update({
      where: { id },
      data: updatePropertySubscriptionPlanDto,
    });
  }

  async remove(id: string) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'propertySubscriptionPlan not found with this id:' + id,
      );
    }
    return await this.prisma.propertySubscriptionPlan.delete({
      where: { id },
    });
  }
}
