import { PrismaService } from '@/helper/prisma.service';
import { IGenericResponse } from '@/interface/common';
import { ApiError } from '@/utils/api_error';
import { PrismaHelperService } from '@/utils/is_existance';
import QueryBuilder from '@/utils/query_builder';
import { HttpStatus, Injectable } from '@nestjs/common';
import { BrokerBid, BrokerBidStatus, Prisma, Property } from '@prisma/client';
import { CreateBrokerBidDto } from './dto/create-broker-bid.dto';

@Injectable()
export class BrokerBidService {
  constructor(
    private prisma: PrismaService,
    private helper: PrismaHelperService,
  ) {}

  async create(user: any, data: CreateBrokerBidDto) {
    const isBrokerExists = await this.prisma.broker.findUnique({
      where: { userId: user?.id },
    });

    if (!isBrokerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Broker not found');
    }

    const property: Property | null = await this.helper.validateEntityExistence(
      'property',
      data?.propertyId,
      'Property Not Found',
    );

    // Check if bid already exists for this broker and property
    const existingBid = await this.prisma.brokerBid.findFirst({
      where: {
        brokerId: isBrokerExists.id,
        propertyId: data?.propertyId,
      },
    });

    if (existingBid) {
      throw new ApiError(
        HttpStatus.CONFLICT,
        'You have already submitted a bid for this property',
      );
    }

    if (isBrokerExists.brokerFirmId) {
      await this.helper.validateEntityExistence(
        'brokerFirm',
        isBrokerExists.brokerFirmId,
        'Broker Firm Not Found',
      );
    }

    return this.prisma.brokerBid.create({
      data: {
        ...data,
        brokerId: isBrokerExists.id,
        brokerFirmId: isBrokerExists.brokerFirmId,
        customerId: property.sellerId,
        propertyId: property?.id,
      } as any,
    });
  }

  async findAll(
    query: Record<string, any>,
  ): Promise<IGenericResponse<BrokerBid[]>> {
    const populateFields = query.populate
      ? query.populate
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const brokderBidInclude: Prisma.BrokerBidInclude = {
      broker: {
        select: {
          fullName: true,
          user: { select: { avatar: true } },
          userId: true,
        },
      },
      brokerFirm: {
        select: { name: true },
      },
    };
    const queryBuilder = new QueryBuilder(this.prisma.brokerBid, query);
    const result = await queryBuilder
      .range()
      .search(['name', 'slug'])
      .filter([`status`, `type`], ['isUsed'], [`price`])
      .sort()
      .paginate()
      .fields()
      .include(brokderBidInclude)
      .populate(populateFields)
      .execute();

    const meta = await queryBuilder.countTotal();

    return { meta, data: result };
  }

  async findOne(id: string) {
    const isBrokerBidExists = await this.prisma.brokerBid
      .findUnique({
        where: { id },
        include: {
          broker: {
            select: { fullName: true, user: { select: { avatar: true } } },
          },
          brokerFirm: {
            select: { name: true },
          },
        },
      })
      .catch(() => null);

    if (!isBrokerBidExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'BrokerBid Not Found');
    }

    return isBrokerBidExists;
  }

  async select(id: string, user: any) {
    return await this.prisma.$transaction(async (tx) => {
      const isCustomerExists = await tx.customer.findUnique({
        where: { userId: user?.id },
      });

      if (!isCustomerExists) {
        throw new ApiError(HttpStatus.NOT_FOUND, `customer not found`);
      }

      const isBidExists = await tx.brokerBid.findUnique({
        where: { id },
      });

      console.log(`is bid exists`, isBidExists);

      if (!isBidExists) {
        throw new ApiError(HttpStatus.NOT_FOUND, `broker bid not found`);
      }

      const selectBid = await tx.brokerBid.update({
        where: { id },
        data: {
          selectedBrokerId: isBidExists?.brokerId,
          selectedBrokerFirmId: isBidExists?.brokerFirmId,
          status: BrokerBidStatus.APPROVED,
        },
      });

      await tx.brokerBid.updateMany({
        where: {
          propertyId: isBidExists?.propertyId,
          id: { not: id },
        },
        data: {
          status: BrokerBidStatus.REJECTED,
        },
      });

      return selectBid;
    });
  }

  async update(id: string, user: any, data: Partial<CreateBrokerBidDto>) {
    const isBrokerExists = await this.prisma.broker.findUnique({
      where: { userId: user?.id },
    });

    if (!isBrokerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Broker not found');
    }

    const existingBid = await this.prisma.brokerBid.findFirst({
      where: {
        id,
      },
    });

    if (!existingBid) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'No existing bid found for this property',
      );
    }

    if (isBrokerExists.brokerFirmId) {
      await this.helper.validateEntityExistence(
        'brokerFirm',
        isBrokerExists.brokerFirmId,
        'Broker Firm Not Found',
      );
    }

    return this.prisma.brokerBid.update({
      where: { id: existingBid.id },
      data: {
        ...data,
        brokerFirmId: isBrokerExists.brokerFirmId, // optional re-update
      } as any,
    });
  }

  async remove(user: any, id: string) {
    const isBrokerExists = await this.prisma.broker.findUnique({
      where: {
        userId: user?.id,
      },
    });

    if (!isBrokerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `broker not found`);
    }

    const isBrokerBidExists = await this.prisma.brokerBid.findUnique({
      where: { id },
    });

    if (!isBrokerBidExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'BrokerBid Not Found');
    }

    return await this.prisma.brokerBid.delete({
      where: { id },
    });
  }
}
