import { PrismaService } from '@/helper/prisma.service';
import { IGenericResponse } from '@/interface/common';
import { ApiError } from '@/utils/api_error';
import { PrismaHelperService } from '@/utils/is_existance';
import QueryBuilder from '@/utils/query_builder';
import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import { HttpStatus, Injectable } from '@nestjs/common';
import { Broker, Prisma, Role } from '@prisma/client';
import { Request } from 'express';
import {
  brokerFilterFields,
  brokerNestedFilters,
  brokerSearchFields,
} from './broker.constant';
import { UpdateBrokerDto } from './dto/update-broker.dto';
@Injectable()
export class BrokerService {
  constructor(
    private prisma: PrismaService,
    private prismaHelper: PrismaHelperService,
  ) {}

  async findAll(
    query: Record<string, any>,
  ): Promise<IGenericResponse<Broker[]>> {
    const populateFields = query.populate
      ? query.populate
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const userInclude: Prisma.UserInclude = {
      broker: {
        include: { brokerFirm: true, user: { select: { avatar: true } } },
      },
    };

    const queryBuilder = new QueryBuilderIsrafil(query, this.prisma.user);
    const result = await queryBuilder

      .filter(brokerFilterFields)
      .search(brokerSearchFields)
      .nestedFilter(brokerNestedFilters)
      .sort()
      .paginate()
      .fields()
      .include(userInclude)
      .rawFilter({
        role: Role.BROKER,
      })
      .populate(populateFields)
      // .getAllQueries()
      .execute();

    const allData = await Promise.all(
      await result?.map(async (e) => {
        const total = await this.prisma.propertySale.aggregate({
          where: {
            brokerId: e?.broker?.id,
          },
          _sum: {
            price: true,
          },
          _avg: {
            price: true,
          },
          _count: true,
        });

        return { ...e, broker: { ...e?.broker, total } };
      }),
    );
    const meta = await queryBuilder.countTotal();

    return { meta, data: allData };
  }

  async findByFirm(
    query: Record<string, any>,
    id: string,
  ): Promise<IGenericResponse<Broker[]>> {
    const populateFields = query.populate
      ? query.populate
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    this.prismaHelper.validateEntityExistence(
      'brokerFirm',
      id,
      'Broker Firm Not Found',
    );

    const include: Prisma.BrokerInclude = {
      user: {
        select: { avatar: true },
      },
    };

    const queryBuilder = new QueryBuilder(this.prisma.broker, query);
    const result = await queryBuilder
      .range()
      .search([`username`, `email`, `contactNo`, `bankId`])
      .filter(
        [`role`, `status`, `lang`],
        ['brokerFirmId', 'propertyId', 'brokerId', 'price', 'status'],
      )
      .sort()
      .paginate()
      .rawFilter({ brokerFirmId: id })
      .fields()
      .include(include)
      .populate(populateFields)
      .execute();

    const allData = await Promise.all(
      await result?.map(async (e) => {
        const total = await this.prisma.propertySale.aggregate({
          where: {
            brokerId: e?.broker?.id,
          },
          _sum: {
            price: true,
          },
          _avg: {
            price: true,
          },
          _count: true,
        });

        return { ...e, broker: { ...e?.broker, total } };
      }),
    );

    const meta = await queryBuilder.countTotal();

    return { meta, data: allData };
  }

  async findOne(id: string) {
    let isBrokerExists = await this.prisma.broker
      .findUnique({
        where: { id },
        include: {
          user: { select: { avatar: true } },
          brokerFirm: { include: { user: { select: { avatar: true } } } },
        },
      })
      .catch(() => null);

    if (!isBrokerExists) {
      isBrokerExists = await this.prisma.broker.findUnique({
        where: { userId: id },
      });
    }

    if (!isBrokerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Broker Not Found');
    }

    const propertiesSold = this.prisma.property.count({
      where: { brokerId: id, status: 'SOLD' },
    });
    const avgAndTotalSales = this.prisma.property.aggregate({
      where: { brokerFirm: { id }, status: 'SOLD' },
      _sum: { price: true },
      _avg: { price: true },
    });
    const broker = this.prisma.user.findUnique({
      where: { id: isBrokerExists?.userId },
      include: { broker: { include: { brokerFirm: true } } },
    });
    const [soldTotal, avgSales, brokerData] = await Promise.all([
      propertiesSold,
      avgAndTotalSales,
      broker,
    ]);
    return {
      ...brokerData,
      propertiesSold: soldTotal || 0,
      avgSales: avgSales._avg.price || 0,
      totalSalesVolume: avgSales._avg.price,
    };
  }
  async update(id: string, data: UpdateBrokerDto, avatar: string) {
    const { broker, ...user } = data;

    const isUserExists = await this.findOne(id);

    const result = await this.prisma.$transaction(
      async (tx) => {
        if (user?.email) {
          const isEmailExists = await tx.user.findUnique({
            where: { email: user?.email, NOT: { id } },
          });

          if (isEmailExists) {
            throw new ApiError(
              HttpStatus.CONFLICT,
              `user email is already exists`,
            );
          }
        }

        if (user.contactNo) {
          const isContactNoExists = await tx.user.findUnique({
            where: { contactNo: user?.contactNo, NOT: { id } },
          });

          if (isContactNoExists) {
            throw new ApiError(
              HttpStatus.CONFLICT,
              `contact no is already exists`,
            );
          }
        }

        const BrokerUpdation = await this.prisma.broker.update({
          where: { id: isUserExists?.broker?.id },
          data: { ...(broker as any) },
        });

        if (!BrokerUpdation) {
          throw new ApiError(HttpStatus.NOT_FOUND, `Broker updation failed`);
        }

        const userUpdation = await this.prisma.user.update({
          where: { id: isUserExists?.id },
          data: { ...user, ...(avatar ? { avatar } : {}) },
        });

        if (!userUpdation) {
          throw new ApiError(HttpStatus.NOT_FOUND, `user updated`);
        }
        return userUpdation;
      },
      {
        maxWait: 5000,
        timeout: 10000,
      },
    );

    return await this.prisma.user.findUnique({
      where: { id: result?.id },
      include: { broker: true },
    });
  }

  async getSellers(req: Request) {
    const user = req.user as any;

    const brokerClients = await this.prisma.customer.findMany({
      where: {
        brokerBids: {
          some: {
            broker: { userId: user.id as string },
            status: { in: ['APPROVED'] },
          },
        },
      },

      include: {
        user: { select: { email: true, contactNo: true, avatar: true } },
      },
    });

    return brokerClients;
  }

  async remove(id: string) {
    const isUserExists = await this.findOne(id);

    if (!isUserExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `user not found`);
    }

    await this.prisma.$transaction(
      async (tx) => {
        const brokerDeletion = await tx.broker.delete({
          where: { id: isUserExists?.broker.id },
        });

        console.log(`see broker deletion`, brokerDeletion);

        const userDeletion = await tx.user.delete({
          where: { id: isUserExists.id },
        });
        return userDeletion;
      },
      {
        maxWait: 5000,
        timeout: 10000,
      },
    );

    return 'user deleted successfully';
  }

  async findAllActiveCustomer(
    query: Record<string, any>,
  ): Promise<IGenericResponse<Broker[]>> {
    const populateFields = query.populate
      ? query.populate
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const userInclude: Prisma.UserInclude = {
      broker: {
        include: { brokerFirm: true, user: { select: { avatar: true } } },
      },
    };
    // const queryBuilder = new QueryBuilder(this.prisma.user, query);
    // const result = await queryBuilder
    //   .range()
    //   .search([])
    //   .filter([], [])
    //   .sort()
    //   .paginate()
    //   .fields()
    //   .include(userInclude)
    //   .rawFilter({
    //     role: Role.BROKER,
    //     ...(query.brokerFirmId && {
    //       broker: { brokerFirmId: query.brokerFirmId },
    //     }),
    //   })
    //   .populate(populateFields)
    //   .execute();
    const queryBuilder = new QueryBuilderIsrafil(query, this.prisma.user);
    const result = await queryBuilder

      .filter(brokerFilterFields)
      .search(brokerSearchFields)
      .nestedFilter(brokerNestedFilters)
      .sort()
      .paginate()
      .fields()
      .include(userInclude)
      .rawFilter({
        // role: Role.BROKER,
      })
      .populate(populateFields)
      .execute();

    const meta = await queryBuilder.countTotal();

    return { meta, data: result };
  }
}
