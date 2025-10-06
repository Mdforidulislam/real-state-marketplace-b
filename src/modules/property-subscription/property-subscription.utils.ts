import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/helper/prisma.service';
import { StripeService } from '@/helper/stripe/stripe.service';
import { ApiError } from '@/utils/api_error';
import {
  Customer,
  Prisma,
  PropertySubscription,
  PropertySubscriptionPlanPrice,
  User,
} from '@prisma/client';
import { subscriptionSection } from '@/constants';
import { ConfigService } from '@/config/config.service';

@Injectable()
export class PropertySubscriptionUtils {
  private readonly logger = new Logger(PropertySubscriptionUtils.name);
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private stripeService: StripeService,
  ) {}

  async createOrUpdateSubcription({
    customerId,
    propertyId,
    propertySubscriptionPlanId,
    paylaod,
  }: {
    customerId: string;
    propertyId: string;
    propertySubscriptionPlanId: string;
    paylaod: Prisma.PropertySubscriptionCreateInput;
  }) {
    const subscription = await this.prisma.propertySubscription.findUnique({
      where: {
        propertyId,
      },
    });

    if (subscription && subscription.subscriptionStatus === 'ACTIVE') {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        'You already have an active subcription with this property',
      );
    } else {
      return await this.prisma.$transaction(async (TX) => {
        const subscription = await TX.propertySubscription.upsert({
          where: {
            propertyId,
          },
          create: paylaod,
          update: {
            subscriptionStatus: 'PENDING',
          },
        });
        console.log({ propertyId, propertySubscriptionPlanId });
        await TX.propertySubscriptionHistory.upsert({
          where: {
            propertyId_propertySubscriptionPlanId: {
              propertyId,
              propertySubscriptionPlanId,
            },
          },
          create: {
            propertyId,
            propertySubscriptionId: subscription.id,
            propertySubscriptionPlanId,
            subscriptionPlanPriceId: subscription.subscriptionPlanPriceId,
            isActive: false,
          },
          update: { isActive: false },
        });
        await TX.customer.update({
          where: { id: customerId },
          data: { stripeCustomerId: paylaod.stripeCustomerId },
        });

        return subscription;
      });
    }
  }

  async validatePlanPrice(planPriceId: string) {
    const planPrice =
      await this.prisma.propertySubscriptionPlanPrice.findUnique({
        where: {
          id: planPriceId,
          propertySubscriptionPlan: { status: 'ACTIVE' },
        },
        include: { propertySubscriptionPlan: true },
      });

    if (!planPrice) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'Active subscription plan not found',
      );
    }
    return planPrice;
  }

  async getCustomerWithUser(userId: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { userId },
      include: { user: true },
    });

    if (!customer) {
      throw new ApiError(
        HttpStatus.FORBIDDEN,
        'Customer account not found. Please re-authenticate.',
      );
    }
    return customer;
  }

  async ensureStripeCustomer(customer: Customer & { user: User }) {
    if (customer.stripeCustomerId) {
      return customer.stripeCustomerId;
    }

    const stripeCustomer = await this.stripeService.stripe.customers.create({
      email: customer.user.email,
      name: customer.fullName,
      metadata: { customerId: customer.id },
    });

    await this.prisma.customer.update({
      where: { id: customer.id },
      data: { stripeCustomerId: stripeCustomer.id },
    });

    return stripeCustomer.id;
  }

  async createCheckoutSession(
    stripeCustomerId: string,
    planPrice: PropertySubscriptionPlanPrice,
    subscription: PropertySubscription,
  ) {
    return await this.stripeService.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      customer: stripeCustomerId,
      line_items: [
        {
          price: planPrice.stripePriceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      subscription_data: {
        metadata: {
          section: subscriptionSection.CUSTOMER_SUBSCRIPTION,
          propertySubscriptionId: subscription.id,
          customerId: subscription.customerId,
          propertySubscriptionPlanId: subscription.propertySubscriptionPlanId,
          propertyId: subscription.propertyId,
        },
      },
      metadata: {
        section: subscriptionSection.CUSTOMER_SUBSCRIPTION,
        propertySubscriptionId: subscription.id,
        customerId: subscription.customerId,
        propertySubscriptionPlanId: subscription.propertySubscriptionPlanId,
        propertyId: subscription.propertyId,
      },

      success_url: `${this.config.get('CLIENT_URL')}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${this.config.get('CLIENT_URL')}/payment/stripe-cancel`,
      client_reference_id: subscription.id, // Useful in webhook to identify user
    });
  }
}
