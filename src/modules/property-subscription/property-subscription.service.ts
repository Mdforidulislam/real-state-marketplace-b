import { HttpStatus, Injectable, Logger } from '@nestjs/common';

import { PrismaService } from '@/helper/prisma.service';
import { Request } from 'express';

import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import { ApiError } from '@/utils/api_error';
import { StripeService } from '@/helper/stripe/stripe.service';
import { Prisma } from '@prisma/client';
import { PropertySubscriptionUtils } from './property-subscription.utils';
import {
  propertySubscriptionFilterFields,
  propertySubscriptionInclude,
  propertySubscriptionNestedFilters,
  propertySubscriptionSearchFields,
} from './property-subscription.constant';
import { CreatePropertySubscriptionDto } from './dto/create-property-subscription.dto';
import { UpdatePropertySubscriptionDto } from './dto/update-property-subscription.dto';
import { ConfigService } from '@/config/config.service';

@Injectable()
export class PropertySubscriptionService {
  private readonly logger = new Logger(PropertySubscriptionService.name);

  constructor(
    private prisma: PrismaService,
    private stripeService: StripeService,
    private config: ConfigService,
    private utils: PropertySubscriptionUtils,
    // private webhookService: PropertySubscriptionWebhookUtilsService,
  ) {}

  async create(payload: CreatePropertySubscriptionDto, req: Request) {
    const user = req.user as any;
    const planPrice = await this.utils.validatePlanPrice(
      payload.subscriptionPlanPriceId,
    );

    const customer = await this.utils.getCustomerWithUser(user.id);

    const stripeCustomerId = await this.utils.ensureStripeCustomer(customer);

    const expiresAt = new Date();
    expiresAt.setDate(
      expiresAt.getDate() + planPrice.propertySubscriptionPlan.durationInDays,
    );

    const subscriptionPayload: Prisma.PropertySubscriptionCreateInput = {
      // ✅ Use relation connect (not scalar fields)
      customer: {
        connect: { id: customer.id },
      },
      property: {
        connect: { id: payload.propertyId },
      },
      planName: planPrice.propertySubscriptionPlan.planName,
      propertySubscriptionPlan: {
        connect: { id: planPrice.propertySubscriptionPlanId },
      },
      subscriptionPlanPrice: {
        connect: { id: planPrice.id },
      },

      // ✅ Core fields
      stripeCustomerId: stripeCustomerId,
      subscriptionStatus: 'PENDING',

      // ✅ Proper Date handling (use Date object, not string)
      expiresAt: expiresAt, // Remove .toISOString()
    };

    const subscription = await this.utils.createOrUpdateSubcription({
      customerId: customer.id,
      propertyId: payload.propertyId,
      propertySubscriptionPlanId: planPrice.propertySubscriptionPlanId,
      paylaod: subscriptionPayload,
    });

    const checkoutSession = await this.utils.createCheckoutSession(
      stripeCustomerId,
      planPrice,
      subscription,
    );

    return { redirectUrl: checkoutSession.url };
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
      this.prisma.propertySubscription,
    );
    const result = await queryBuilder
      .filter(propertySubscriptionFilterFields)
      .search(propertySubscriptionSearchFields)
      .nestedFilter(propertySubscriptionNestedFilters)
      .sort()
      .paginate()
      .fields()
      .include(propertySubscriptionInclude)
      .rawFilter({})
      .populate(populateFields)
      // .getAllQueries()
      .execute();

    const meta = await queryBuilder.countTotal();
    return { meta, data: result };
  }

  async findOne(id: string) {
    return await this.prisma.propertySubscription.findUnique({
      where: { id },
    });
  }

  async update(
    id: string,
    updateCustomerSubscriptionDto: UpdatePropertySubscriptionDto,
  ) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'customerSubscription not found with this id:' + id,
      );
    }
    return await this.prisma.propertySubscription.update({
      where: { id },
      data: updateCustomerSubscriptionDto,
    });
  }

  async remove(id: string) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'customerSubscription not found with this id:' + id,
      );
    }
    return await this.prisma.propertySubscription.delete({
      where: { id },
    });
  }
}
