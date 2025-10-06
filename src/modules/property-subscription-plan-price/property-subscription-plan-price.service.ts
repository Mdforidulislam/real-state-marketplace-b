import { HttpStatus, Injectable } from '@nestjs/common';
import { CreatePropertySubscriptionPlanPriceDto } from './dto/create-property-subscription-plan-price.dto';
import { UpdatePropertySubscriptionPlanPriceDto } from './dto/update-property-subscription-plan-price.dto';
import { PrismaService } from '@/helper/prisma.service';
import { Request } from 'express';
import {
  propertySubscriptionPlanPriceFilterFields,
  propertySubscriptionPlanPriceInclude,
  propertySubscriptionPlanPriceNestedFilters,
  propertySubscriptionPlanPriceOmit,
  propertySubscriptionPlanPriceSearchFields,
} from './property-subscription-plan-price.constant';
import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import { ApiError } from '@/utils/api_error';

@Injectable()
export class PropertySubscriptionPlanPriceService {
  constructor(private prisma: PrismaService) {}

  async create(
    createPropertySubscriptionPlanPriceDto: CreatePropertySubscriptionPlanPriceDto,
  ) {
    return await this.prisma.propertySubscriptionPlanPrice.create({
      data: createPropertySubscriptionPlanPriceDto,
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
      this.prisma.propertySubscriptionPlanPrice,
    );
    const result = await queryBuilder

      .filter(propertySubscriptionPlanPriceFilterFields)
      .search(propertySubscriptionPlanPriceSearchFields)
      .nestedFilter(propertySubscriptionPlanPriceNestedFilters)
      .sort()
      .paginate()
      .fields()
      .include(propertySubscriptionPlanPriceInclude)
      .rawFilter({})
      .populate(populateFields)
      .omit(propertySubscriptionPlanPriceOmit)
      // .getAllQueries()
      .execute();

    const meta = await queryBuilder.countTotal();
    return { meta, data: result };
  }

  async findOne(id: string) {
    return await this.prisma.propertySubscriptionPlanPrice.findUnique({
      where: { id },
    });
  }

  async update(
    id: string,
    updatePropertySubscriptionPlanPriceDto: UpdatePropertySubscriptionPlanPriceDto,
  ) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'propertySubscriptionPlanPrice not found with this id:' + id,
      );
    }
    return await this.prisma.propertySubscriptionPlanPrice.update({
      where: { id },
      data: updatePropertySubscriptionPlanPriceDto,
    });
  }

  async remove(id: string) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'propertySubscriptionPlanPrice not found with this id:' + id,
      );
    }
    return await this.prisma.propertySubscriptionPlanPrice.delete({
      where: { id },
    });
  }
}
