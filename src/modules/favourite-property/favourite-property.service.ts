import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateFavouritePropertyDto } from './dto/create-favourite-property.dto';
import { PrismaService } from '@/helper/prisma.service';
import { Request } from 'express';
import QueryBuilder from '@/utils/query_builder';
import { Prisma } from '@prisma/client';
import { ApiError } from '@/utils/api_error';

@Injectable()
export class FavouritePropertyService {
  constructor(private prisma: PrismaService) {}

  async toggle(dto: CreateFavouritePropertyDto, user: any) {
    const isCustomerExists = await this.prisma.customer.findUnique({
      where: { userId: user?.id },
    });

    if (!isCustomerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `customer not found`);
    }

    const existing = await this.prisma.favouriteProperty.findFirst({
      where: {
        customerId: isCustomerExists?.id,
        propertyId: dto.propertyId,
      },
    });

    if (existing) {
      return await this.prisma.favouriteProperty.delete({
        where: { id: existing.id },
      });
    } else {
      return await this.prisma.favouriteProperty.create({
        data: {
          propertyId: dto?.propertyId,
          customerId: isCustomerExists?.id,
        },
      });
    }
  }

  async findAll(req: Request) {
    const query = req.query;
    const user: any = req?.user;

    const isCustomerExists = await this.prisma.customer.findUnique({
      where: { userId: user?.id },
    });

    const populateFields = (query.populate as string)
      ? (query.populate as string)
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const includeObj: Prisma.FavouritePropertyInclude = {};
    const queryBuilder = new QueryBuilder(this.prisma.favouriteProperty, query);

    const include: Prisma.FavouritePropertyInclude = {
      property: { include: { files: true } },
      customer: true,
    };

    const result = await queryBuilder
      .range()
      .search([])
      .filter([], [])
      .sort()
      .paginate()
      .fields()
      .include(includeObj)
      .populate(populateFields)
      .rawFilter({
        ...(query?.customerId ? { customerId: isCustomerExists?.id } : {}),
      })
      .include(include)
      .execute();

    const meta = await queryBuilder.countTotal();
    return { meta, data: result };
  }

  async findOne(id: string) {
    return await this.prisma.favouriteProperty.findUnique({
      where: { id },
      include: {
        property: true,
        customer: true,
      },
    });
  }
}
