import { PrismaService } from '@/helper/prisma.service';
import { IGenericResponse } from '@/interface/common';
import { ApiError } from '@/utils/api_error';
import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import { HttpStatus, Injectable } from '@nestjs/common';
import { BrokerFirm, Prisma, Role } from '@prisma/client';
import {
  brokderFirmNestedFilters,
  brokderFirmRangeFilter,
  userFirmInclude,
} from './broker-firm.constant';
import { UpdateBrokerFirmDto } from './dto/update-broker-firm.dto';
// import { UpdateBrokerFirmDto } from './dto/update-BrokerFirm.dto';

@Injectable()
export class BrokerFirmService {
  constructor(private prisma: PrismaService) {}

  async findAll(
    query: Record<string, any>,
  ): Promise<IGenericResponse<BrokerFirm[]>> {
    const populateFields = query.populate
      ? query.populate
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const rawFilter: Prisma.UserWhereInput = {
      role: Role.BROKER_FIRM,
      ...(query.brokerFirmId && { brokerFirmId: query.brokerFirmId }),
    };

    const queryBuilder = new QueryBuilderIsrafil(query, this.prisma.user);
    const result = await queryBuilder
      .filterByRange(brokderFirmRangeFilter)
      .filter([`role`, `status`, `lang`])
      .search([`username`, `email`, `contactNo`, `bankId`])
      .nestedFilter(brokderFirmNestedFilters)
      .sort()
      .paginate()
      .fields()
      .include(userFirmInclude)
      .rawFilter({ ...rawFilter })
      .populate(populateFields)
      .execute();

    const allData = await result?.map(async (e) => {
      const total = await this.prisma.propertySale.aggregate({
        where: {
          brokerFirmId: e?.brokerFirm?.id,
        },
        _sum: {
          price: true,
        },
        _avg: {
          price: true,
        },
      });

      return { ...e, brokerFirm: { ...e?.brokerFirm, total } };
    });

    const meta = await queryBuilder.countTotal();

    return { meta, data: await Promise.all(allData) };
  }

  async findOne(id: string) {
    let isBrokerFirmExists = await this.prisma.brokerFirm
      .findUnique({
        where: { userId: id },
      })
      .catch(() => null);

    if (!isBrokerFirmExists) {
      isBrokerFirmExists = await this.prisma.brokerFirm.findUnique({
        where: { userId: id },
      });
    }

    if (!isBrokerFirmExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'BrokerFirm Not Found');
    }

    const totalProperties = this.prisma.property.count({
      where: { brokerFirm: { userId: id }, status: 'SOLD' },
    });

    const totalAvgAndSales = this.prisma.property.aggregate({
      where: { brokerFirm: { userId: id } },
      _sum: { price: true },
    });

    const totalBrokers = this.prisma.broker.count({
      where: { brokerFirm: { userId: id } },
    });

    const [propertiesCount, avgAndTotalSales, brokersCount] = await Promise.all(
      [totalProperties, totalAvgAndSales, totalBrokers],
    );

    const firm = await this.prisma.user.findUnique({
      where: { id: isBrokerFirmExists?.userId },
      include: { brokerFirm: true },
    });

    return {
      ...firm,
      brokerFirm: {
        ...firm.brokerFirm,
        propertiesSold: propertiesCount,
        totalSales: avgAndTotalSales._sum.price || 0,
        brokersCount,
      },
    };
  }

  async update(id: string, data: UpdateBrokerFirmDto, avatar: string) {
    const { brokerFirm, ...user } = data;

    const isUserExists = await this.prisma.user.findUnique({
      where: { id },
      include: { brokerFirm: true },
    });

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

        const brokerFirmUpdation = await this.prisma.brokerFirm.update({
          where: { id: isUserExists?.brokerFirm?.id },
          data: { ...(brokerFirm as any) },
        });

        if (!brokerFirmUpdation) {
          throw new ApiError(
            HttpStatus.NOT_FOUND,
            `BrokerFirm updation failed`,
          );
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
      include: { brokerFirm: true },
    });
  }

  async remove(id: string) {
    const isUserExists = await this.prisma.user.findUnique({
      where: { id },
      include: { brokerFirm: true },
    });

    if (!isUserExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `user not found`);
    }

    await this.prisma.$transaction(
      async (tx) => {
        const brokerFirmDeletion = await tx.brokerFirm.delete({
          where: { id: isUserExists?.brokerFirm.id },
        });

        console.log(`see broker firm`, brokerFirmDeletion);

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
}
