import { HttpStatus, Injectable } from '@nestjs/common';
import { CreatePropertyBoostingPlanDto } from './dto/create-property-boosting-plan.dto';
import { UpdatePropertyBoostingPlanDto } from './dto/update-property-boosting-plan.dto';
import { PrismaService } from '@/helper/prisma.service';
import { Request } from 'express';
import {
  propertyBoostingPlanExclude,
  propertyBoostingPlanFilterFields,
  propertyBoostingPlanInclude,
  propertyBoostingPlanNestedFilters,
  propertyBoostingPlanSearchFields,
} from './property-boosting-plan.constant';
import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import { ApiError } from '@/utils/api_error';

@Injectable()
export class PropertyBoostingPlanService {
  constructor(private prisma: PrismaService) {}

  async create(createPropertyBoostingPlanDto: CreatePropertyBoostingPlanDto) {
    return await this.prisma.propertyBoostingPlan.create({
      data: createPropertyBoostingPlanDto,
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
      this.prisma.propertyBoostingPlan,
    );
    const result = await queryBuilder

      .filter(propertyBoostingPlanFilterFields)
      .search(propertyBoostingPlanSearchFields)
      .nestedFilter(propertyBoostingPlanNestedFilters)
      .sort()
      .paginate()
      .fields()
      .include(propertyBoostingPlanInclude)
      .omit(propertyBoostingPlanExclude)
      .rawFilter({})
      .populate(populateFields)
      // .getAllQueries()
      .execute();

    const meta = await queryBuilder.countTotal();
    return { meta, data: result };
  }

  async findOne(id: string) {
    return await this.prisma.propertyBoostingPlan.findUnique({
      where: { id },
    });
  }

  async update(
    id: string,
    updatePropertyBoostingPlanDto: UpdatePropertyBoostingPlanDto,
  ) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'propertyBoostingPlan not found with this id:' + id,
      );
    }
    return await this.prisma.propertyBoostingPlan.update({
      where: { id },
      data: updatePropertyBoostingPlanDto,
    });
  }

  async remove(id: string) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'propertyBoostingPlan not found with this id:' + id,
      );
    }
    return await this.prisma.propertyBoostingPlan.delete({
      where: { id },
    });
  }
}
