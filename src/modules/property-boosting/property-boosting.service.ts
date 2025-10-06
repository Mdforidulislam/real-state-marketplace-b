import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { CreatePropertyBoostingDto } from './dto/create-property-boosting.dto';
import { UpdatePropertyBoostingDto } from './dto/update-property-boosting.dto';
import { PrismaService } from '@/helper/prisma.service';
import { Request } from 'express';
import {
  propertyBoostingFilterFields,
  propertyBoostingInclude,
  propertyBoostingNestedFilters,
  propertyBoostingSearchFields,
} from './property-boosting.constant';
import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import { ApiError } from '@/utils/api_error';
import { Prisma } from '@prisma/client';
import { StripeService } from '@/helper/stripe/stripe.service';
// import { PropertyBoostingWebhookUtilsService } from './property-boosting-webhook.service';
// import Stripe from 'stripe';
import { subscriptionSection } from '@/constants';
import { ConfigService } from '@/config/config.service';

@Injectable()
export class PropertyBoostingService {
  private readonly logger = new Logger(PropertyBoostingService.name);
  constructor(
    private prisma: PrismaService,
    private stripeService: StripeService,
    private config: ConfigService,
    // private webhoookService: PropertyBoostingWebhookUtilsService,
  ) {}

  async create(payload: CreatePropertyBoostingDto, req: Request) {
    const user = req.user as any;
    const customer = await this.prisma.customer.findUnique({
      where: { userId: user.id },
    });

    if (!customer) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'Customer profile not found please login again ',
      );
    }
    const property = await this.prisma.property.findUnique({
      where: { id: payload.propertyId, sellerId: customer.id },
    });

    if (!property) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        'Please check you property id',
      );
    }

    const propertySubscription =
      await this.prisma.propertySubscription.findFirst({
        where: {
          customerId: customer.id,
          propertySubscriptionPlanId: payload.propertySubscriptionPlanId,
        },
      });

    if (!propertySubscription) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'No previous subcription for this property',
      );
    }

    if (propertySubscription.subscriptionStatus === 'ACTIVE') {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'Your already have an active property advirtisement',
      );
    }

    const activeBoosting = await this.prisma.propertyBoosting.findFirst({
      where: {
        propertyId: payload.propertyId,
        propertyBoostingPlanId: payload.propertyBoostingPlanId,
        status: 'ACTIVE',
      },
    });

    if (activeBoosting) {
      throw new ApiError(
        HttpStatus.CONFLICT,
        'You already have active boosting for this property',
      );
    }

    const boostingPlan = await this.prisma.propertyBoostingPlan.findUnique({
      where: { id: payload.propertyBoostingPlanId },
    });

    if (!boostingPlan) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'No boosting plan found with this id:' + payload.propertyBoostingPlanId,
      );
    }
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + boostingPlan.durationInDays);

    const result = await this.prisma.$transaction(async (TX) => {
      const boostingData: Prisma.PropertyBoostingCreateInput = {
        startDate: new Date(),
        endDate: expiresAt.toISOString(),
        property: { connect: { id: payload.propertyId } },
        propertySubscription: {
          connect: { id: propertySubscription.id },
        },
        propertyBoostingPlan: {
          connect: { id: payload.propertyBoostingPlanId },
        },
      };

      const boosting = await TX.propertyBoosting.create({
        data: { ...boostingData, status: 'PENDING' },
      });

      const checkoutSession =
        await this.stripeService.stripe.checkout.sessions.create({
          payment_method_types: ['card'],
          customer: customer.stripeCustomerId,
          line_items: [
            {
              price: boostingPlan.stripePriceId,
              quantity: 1,
            },
          ],
          mode: 'subscription',
          subscription_data: {
            metadata: {
              section: subscriptionSection.BOOSTING,
              propertyId: payload.propertyId,
              boostingId: boosting.id,
            },
          },
          metadata: {
            section: subscriptionSection.BOOSTING,
            propertyId: payload.propertyId,
            boostingId: boosting.id,
          },

          success_url: `${this.config.get('CLIENT_URL')}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${this.config.get('CLIENT_URL')}/payment/stripe-cancel`,
          client_reference_id: boosting.id, // Useful in webhook to identify user
        });

      return checkoutSession;
    });

    return { redirectUrl: result.url };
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
      this.prisma.propertyBoosting,
    );
    const result = await queryBuilder

      .filter(propertyBoostingFilterFields)
      .search(propertyBoostingSearchFields)
      .nestedFilter(propertyBoostingNestedFilters)
      .sort()
      .paginate()
      .fields()
      .include(propertyBoostingInclude)
      .rawFilter({})
      .populate(populateFields)
      // .getAllQueries()
      .execute();

    const meta = await queryBuilder.countTotal();
    return { meta, data: result };
  }

  async findOne(id: string) {
    return await this.prisma.propertyBoosting.findUnique({
      where: { id },
    });
  }

  async update(id: string, payload: UpdatePropertyBoostingDto) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'propertyBoosting not found with this id:' + id,
      );
    }
    return { id, payload };
  }

  async remove(id: string) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'propertyBoosting not found with this id:' + id,
      );
    }
    return await this.prisma.propertyBoosting.delete({
      where: { id },
    });
  }
}
