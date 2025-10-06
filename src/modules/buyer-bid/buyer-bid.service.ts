import { AppEvents } from '@/events/app-events.service';
import { PrismaService } from '@/helper/prisma.service';
import { IGenericResponse } from '@/interface/common';
import { ApiError } from '@/utils/api_error';
import { PrismaHelperService } from '@/utils/is_existance';
import QueryBuilder from '@/utils/query_builder';
import { HttpStatus, Injectable } from '@nestjs/common';
import { BuyerBid, BuyerBidStatus, Prisma, Property } from '@prisma/client';
import { NotificationService } from '../notification/notification.service';
import { CreateBuyerBidDto } from './dto/create-buyer-bid.dto';

@Injectable()
export class BuyerBidService {
  constructor(
    private prisma: PrismaService,
    private helper: PrismaHelperService,
    private events: AppEvents,
    private notificationService: NotificationService,
  ) {}

  async create(user: any, data: CreateBuyerBidDto) {
    const isBuyerExists = await this.prisma.customer.findUnique({
      where: { userId: user?.id },
    });

    if (!isBuyerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Buyer not found');
    }

    const property: Property | null = await this.helper.validateEntityExistence(
      'property',
      data?.propertyId,
      'Property Not Found',
    );

    const existingBid = await this.prisma.buyerBid.findFirst({
      where: {
        buyerId: isBuyerExists.id,
        propertyId: data?.propertyId,
      },
    });

    if (property?.sellerId === isBuyerExists?.id) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        `You can't bid in your own property`,
      );
    }

    if (existingBid) {
      throw new ApiError(
        HttpStatus.CONFLICT,
        'You have already submitted a bid for this property',
      );
    }

    const bid = await this.prisma.buyerBid.create({
      data: {
        ...data,
        brokerId: property.brokerId,
        buyerId: isBuyerExists?.id,
        sellerId: property?.sellerId,
        brokerFirmId: property.brokerFirmId,
        propertyId: property?.id,
      },
    });

    await this.notificationService.sendBidCreatedNotification(
      property.sellerId,
      bid,
      isBuyerExists.fullName,
    );

    await this.events.bidCreated({ bid, propertyId: data?.propertyId });

    return bid;
  }

  async findAll(
    query: Record<string, any>,
  ): Promise<IGenericResponse<BuyerBid[]>> {
    const populateFields = query.populate
      ? query.populate
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const brokderBidInclude: Prisma.BuyerBidInclude = {
      buyer: {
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
    const queryBuilder = new QueryBuilder(this.prisma.buyerBid, query);
    const result = await queryBuilder
      .range()
      .search([`name`, `description`])
      .filter([], ['isUsed'])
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
    const isBuyerBidExists = await this.prisma.buyerBid
      .findUnique({
        where: { id },
        include: {
          buyer: {
            select: { fullName: true, user: { select: { avatar: true } } },
          },
          seller: {
            select: { fullName: true, user: { select: { avatar: true } } },
          },
          brokerFirm: {
            select: { name: true },
          },
        },
      })
      .catch(() => null);

    if (!isBuyerBidExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'BuyerBid Not Found');
    }

    return isBuyerBidExists;
  }

  async select(id: string, user: any) {
    if (!user || !user.id) {
      throw new ApiError(HttpStatus.UNAUTHORIZED, 'User not authenticated');
    }

    return await this.prisma.$transaction(async (tx) => {
      const broker = await tx.broker.findUnique({
        where: { userId: user.id },
      });

      if (!broker) {
        throw new ApiError(HttpStatus.NOT_FOUND, 'Broker not found');
      }

      const bid = await tx.buyerBid.findUnique({
        where: { id },
      });
      if (!bid) {
        throw new ApiError(HttpStatus.NOT_FOUND, 'Buyer bid not found');
      }

      if (!bid.propertyId || !bid.buyerId) {
        throw new ApiError(
          HttpStatus.BAD_REQUEST,
          'Bid is missing required fields',
        );
      }

      const updatedBid = await tx.buyerBid.update({
        where: { id },
        data: {
          selectedBuyerId: bid.buyerId,
          status: BuyerBidStatus.APPROVED,
        },
        include: {
          seller: true,
          buyer: true,
        },
      });

      if (!updatedBid.seller) {
        throw new ApiError(
          HttpStatus.NOT_FOUND,
          'Seller not found for this bid',
        );
      }

      await tx.property.update({
        where: { id: updatedBid.propertyId },
        data: { buyerId: updatedBid.buyerId },
      });

      await tx.buyerBid.updateMany({
        where: {
          propertyId: updatedBid.propertyId,
          id: { not: id },
        },
        data: {
          status: BuyerBidStatus.REJECTED,
          selectedBuyerId: null,
        },
      });

      this.events.bidSelected({
        bid: updatedBid,
        propertyId: updatedBid.propertyId,
      });

      await this.notificationService.sendBidSelectedNotification(
        updatedBid.seller.id,
        updatedBid,
        updatedBid.seller.fullName,
      );

      await this.notificationService.sendBidSelectedNotification(
        updatedBid.buyer.id,
        updatedBid,
        updatedBid.buyer.fullName,
      );

      return updatedBid;
    });
  }

  async reject(id: string, user: any) {
    if (!user || !user.id) {
      throw new ApiError(HttpStatus.UNAUTHORIZED, 'User not authenticated');
    }

    return await this.prisma.$transaction(async (tx) => {
      const broker = await tx.broker.findUnique({
        where: { userId: user.id },
      });

      if (!broker) {
        throw new ApiError(HttpStatus.NOT_FOUND, 'Broker not found');
      }

      const bid = await tx.buyerBid.findUnique({
        where: { id },
      });

      if (!bid) {
        throw new ApiError(HttpStatus.NOT_FOUND, 'Buyer bid not found');
      }

      if (bid.status === BuyerBidStatus.REJECTED) {
        throw new ApiError(HttpStatus.BAD_REQUEST, `Bid is already rejected`);
      }

      let updatedBid = await tx.buyerBid.update({
        where: { id },
        data: {
          status: BuyerBidStatus.REJECTED,
          selectedBuyerId: null,
        },
        include: {
          buyer: true,
          seller: true,
        },
      });

      await tx.property.update({
        where: { id: updatedBid.propertyId },
        data: { buyerId: null },
      });

      updatedBid = await tx.buyerBid.findUnique({
        where: { id },
        include: { buyer: true, seller: true },
      });

      if (!updatedBid.buyer) {
        throw new ApiError(
          HttpStatus.NOT_FOUND,
          'Buyer not found for this bid',
        );
      }

      await this.notificationService.sendBidRejectedNotification(
        updatedBid.buyer.id,
        updatedBid,
        updatedBid.buyer.fullName,
      );

      if (updatedBid.seller) {
        await this.notificationService.sendBidRejectedNotification(
          updatedBid.seller.id,
          updatedBid,
          updatedBid.seller.fullName,
        );
      }

      return updatedBid;
    });
  }

  async update(bidId: string, user: any, data: Partial<CreateBuyerBidDto>) {
    const isBuyerExists = await this.prisma.customer.findUnique({
      where: { userId: user?.id },
    });

    if (!isBuyerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Buyer not found');
    }

    const existingBid = await this.prisma.buyerBid.findUnique({
      where: { id: bidId },
      include: { property: true },
    });

    if (!existingBid) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Bid not found');
    }

    if (existingBid?.status !== BuyerBidStatus.SUBMITTED) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        `You can't update the bid when your bid status is ${existingBid?.status}`,
      );
    }

    if (existingBid.buyerId !== isBuyerExists.id) {
      throw new ApiError(
        HttpStatus.FORBIDDEN,
        'You are not allowed to update this bid',
      );
    }

    if (data.propertyId && data.propertyId !== existingBid.propertyId) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        'Property cannot be changed for an existing bid',
      );
    }

    const updatedBid = await this.prisma.buyerBid.update({
      where: { id: bidId },
      data: {
        price: data.price ?? existingBid.price,
        status: data.status ?? existingBid.status,
      },
    });

    this.events.bidUpdated({
      bid: updatedBid,
      propertyId: existingBid.propertyId,
    });

    await this.notificationService.sendBidUpdatedNotification(
      existingBid.sellerId,
      updatedBid,
      isBuyerExists.fullName,
    );

    return updatedBid;
  }

  async remove(user: any, id: string) {
    const isBuyerExists = await this.prisma.customer.findUnique({
      where: {
        userId: user?.id,
      },
    });

    if (!isBuyerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `Buyer not found`);
    }

    const isBuyerBidExists = await this.prisma.buyerBid.findUnique({
      where: { id },
    });

    if (!isBuyerBidExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'BuyerBid Not Found');
    }

    return await this.prisma.buyerBid.delete({
      where: { id },
    });
  }
}
