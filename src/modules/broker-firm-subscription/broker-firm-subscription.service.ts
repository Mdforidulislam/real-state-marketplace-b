import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { CreateBrokerFirmSubscriptionDto } from './dto/create-broker-firm-subscription.dto';
import { UpdateBrokerFirmSubscriptionDto } from './dto/update-broker-firm-subscription.dto';
import { PrismaService } from '@/helper/prisma.service';
import {
  brokerFirmSubscriptionFilterFields,
  brokerFirmSubscriptionInclude,
  brokerFirmSubscriptionNestedFilters,
  brokerFirmSubscriptionSearchFields,
} from './broker-firm-subscription.constant';
import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import { ApiError } from '@/utils/api_error';
import { Request } from 'express';
import { StripeService } from '@/helper/stripe/stripe.service';
// import Stripe from 'stripe';
import { BrokerFirmUtilsService } from './broker-firm.subscription.utils';
// import { BrokerFirmSubcriptionWebhookUtilsService } from './broker--firm-subscription-webhook.utils';
import { subscriptionSection } from '@/constants';
import { ConfigService } from '@/config/config.service';
@Injectable()
export class BrokerFirmSubscriptionService {
  private readonly logger = new Logger(BrokerFirmSubscriptionService.name);
  constructor(
    private prisma: PrismaService,
    private stripeService: StripeService,
    private config: ConfigService,
    private utils: BrokerFirmUtilsService,
    // private webhookUtils: BrokerFirmSubcriptionWebhookUtilsService,
  ) {}

  async create(
    createBrokerFirmSubscriptionDto: CreateBrokerFirmSubscriptionDto,
    req: Request,
  ): Promise<{ redirectUrl: string }> {
    const user = req.user as any; // ✅ Properly typed (define `AuthUser` interface)

    // 1. Validate subscription plan
    const subscriptionPlan =
      await this.prisma.brokerFirmSubscriptionPlan.findUnique({
        where: {
          id: createBrokerFirmSubscriptionDto.brokerFirmSubscriptionPlanId,
        },
      });

    if (!subscriptionPlan) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Subscription plan not found.');
    }

    if (!subscriptionPlan.stripePriceId) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'Stripe Price id couldn"t found for thi plan',
      );
    }

    // 2. Ensure user is a valid BROKER_FIRM with associated firm
    const brokerFirmUser = await this.prisma.user.findUnique({
      where: { id: user.id, role: 'BROKER_FIRM' },
      include: { brokerFirm: true },
    });

    if (!brokerFirmUser || !brokerFirmUser.brokerFirm) {
      throw new ApiError(
        HttpStatus.FORBIDDEN,
        'Access denied. Invalid broker firm account.',
      );
    }

    const brokerFirm = brokerFirmUser.brokerFirm;

    // 3. Create Stripe customer
    const stripeCustomer = await this.stripeService.stripe.customers.create({
      email: brokerFirmUser.email,
      name: brokerFirm.name,
      metadata: {
        brokerFirmId: brokerFirm.id,
      },
    });

    // 4. Check for existing subscription
    const existingSubscription =
      await this.prisma.brokerFirmSubscription.findUnique({
        where: { brokerFirmId: brokerFirm.id },
      });

    // 5. Block if active, otherwise reuse/update the record
    if (
      existingSubscription &&
      existingSubscription.subscriptionStatus === 'ACTIVE'
    ) {
      throw new ApiError(
        HttpStatus.CONFLICT,
        'You already have an active subscription.',
      );
    }

    // 6. Upsert subscription (create if not exists, update if inactive)
    const subscription = await this.prisma.brokerFirmSubscription.upsert({
      where: { brokerFirmId: brokerFirm.id },
      update: {
        brokerFirmSubscriptionPlanId: subscriptionPlan.id,
        stripeCustomerId: stripeCustomer.id,
        subscriptionStatus: 'PENDING',
        stripeSubscriptionId: null, // Will be set by webhook upon success
      },
      create: {
        brokerFirmId: brokerFirm.id,
        brokerFirmSubscriptionPlanId: subscriptionPlan.id,
        stripeCustomerId: stripeCustomer.id,
        subscriptionStatus: 'PENDING',
      },
    });

    // 7. Create Stripe Checkout Session
    const trialPeriodDays = subscriptionPlan.trialPeriodDays;
    // Optional: Enforce trial only for new customers
    // if (existingSubscription) trialPeriodDays = 0;

    const checkoutSession =
      await this.stripeService.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        customer: stripeCustomer.id,
        line_items: [
          {
            price: subscriptionPlan.stripePriceId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        subscription_data: {
          ...(trialPeriodDays > 0
            ? { trial_period_days: trialPeriodDays }
            : {}),
          metadata: {
            brokerFirmId: brokerFirm.id,
            brokerFirmSubscriptionPlanId: subscriptionPlan.id,
            section: subscriptionSection.BROKER_FIRM,
          },
        },
        metadata: {
          section: subscriptionSection.BROKER_FIRM,
          brokerFirmId: brokerFirm.id,
          brokerFirmSubscriptionPlanId: subscriptionPlan.id,
        },
        success_url: `${this.config.get('CLIENT_URL')}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${this.config.get('CLIENT_URL')}/payment/stripe-cancel`,
        client_reference_id: subscription.id, // Useful in webhook to identify user
        // Remove `adaptive_pricing: {}` unless you're using Stripe Billing Schedules
      });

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
      this.prisma.brokerFirmSubscription,
    );
    const result = await queryBuilder

      .filter(brokerFirmSubscriptionFilterFields)
      .search(brokerFirmSubscriptionSearchFields)
      .nestedFilter(brokerFirmSubscriptionNestedFilters)
      .sort()
      .paginate()
      .fields()
      .include(brokerFirmSubscriptionInclude)
      .rawFilter({})
      .populate(populateFields)
      // .getAllQueries()
      .execute();

    const meta = await queryBuilder.countTotal();
    return { meta, data: result };
  }

  async findOne(id: string) {
    return await this.prisma.brokerFirmSubscription.findUnique({
      where: { id },
    });
  }

  async update(
    id: string,
    updateBrokerFirmSubscriptionDto: UpdateBrokerFirmSubscriptionDto,
  ) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'brokerFirmSubscription not found with this id:' + id,
      );
    }
    return await this.prisma.brokerFirmSubscription.update({
      where: { id },
      data: updateBrokerFirmSubscriptionDto,
    });
  }

  async remove(id: string) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'brokerFirmSubscription not found with this id:' + id,
      );
    }
    return await this.prisma.brokerFirmSubscription.delete({
      where: { id },
    });
  }
}
