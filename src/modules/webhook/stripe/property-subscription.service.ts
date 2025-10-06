import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/helper/prisma.service';
import Stripe from 'stripe';
import { StripeService } from '@/helper/stripe/stripe.service';
import { SubscriptionStatus } from '@prisma/client';
import { IPropertySubscriptionStripeMetaData } from '@/interface/common';
import { ConfigService } from '@/config/config.service';

@Injectable()
export class PropertySubscriptionWebhookService {
  private readonly logger = new Logger(PropertySubscriptionWebhookService.name);

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private stripeService: StripeService,
  ) {}

  /** ✅ Utility to fetch subscription + boostingId */
  private async getSubscriptionWithSubcriptionId(
    subscriptionId: string,
  ): Promise<{
    subscription: Stripe.Subscription;
    propertySubscriptionId: string | null;
  }> {
    const subscription =
      await this.stripeService.stripe.subscriptions.retrieve(subscriptionId);
    return {
      subscription,
      propertySubscriptionId:
        subscription.metadata?.propertySubscriptionId ?? null,
    };
  }

  /** ✅ Checkout session completed */
  async handleCheckoutSessionCompleted(event: Stripe.Event) {
    const session = event.data.object as Stripe.Checkout.Session;
    const metadata = session.metadata as IPropertySubscriptionStripeMetaData;
    const propertySubscriptionId = metadata?.propertySubscriptionId;
    if (!propertySubscriptionId || !session.client_reference_id) {
      this.logger.warn(
        '❌ Missing propertySubscriptionId or client_reference_id in session',
      );
      return;
    }

    // End subscription at period end
    await this.stripeService.stripe.subscriptions.update(
      session.subscription as string,
      {
        cancel_at_period_end: true,
      },
    );

    // Update propertySubscription with customerId
    await this.prisma.propertySubscription.update({
      where: { id: session.client_reference_id },
      data: { stripeCustomerId: session.customer as string },
    });

    this.logger.log(
      `✅ Customer Subscription ${propertySubscriptionId} linked with customer ${session.customer}`,
    );
  }

  /** ✅ Invoice paid */
  async handleInvoicePaid(event: Stripe.Event) {
    const invoice = event.data.object as Stripe.Invoice;
    const stripeSubscriptionId =
      invoice.parent.subscription_details.subscription;

    const metaData = invoice.parent.subscription_details
      .metadata as IPropertySubscriptionStripeMetaData;

    if (!stripeSubscriptionId) return;

    const { subscription, propertySubscriptionId } =
      await this.getSubscriptionWithSubcriptionId(
        stripeSubscriptionId as string,
      );
    if (!propertySubscriptionId) {
      this.logger.log('❌ No Property Subscription on invoice subscription');
      return;
    }

    const propertySubscription =
      await this.prisma.propertySubscription.findUnique({
        where: { id: propertySubscriptionId },
      });
    if (!propertySubscription) {
      this.logger.warn(
        `❌ No Property Subscription found for propertySubscriptionId: ${propertySubscriptionId}`,
      );
      return;
    }

    const subcriptionHistory =
      await this.prisma.propertySubscriptionHistory.findUnique({
        where: {
          propertyId_propertySubscriptionPlanId: {
            propertyId: metaData.propertyId,
            propertySubscriptionPlanId: metaData.propertySubscriptionPlanId,
          },
        },
        include: { propertySubscriptionPlan: true },
      });

    await this.prisma.$transaction(async (tx) => {
      await tx.propertySubscription.update({
        where: { id: propertySubscriptionId },
        data: {
          subscriptionStatus: this.mapStripeStatus(subscription.status),
          expiresAt: this.toDateOrNull(
            subscription.items.data[0].current_period_end,
          ),
          planName: subcriptionHistory.propertySubscriptionPlan.planName,
          property: {
            update: {
              packageType: subcriptionHistory.propertySubscriptionPlan.planName,
            },
          },
        },
      });

      await tx.propertySubscriptionHistory.update({
        where: {
          propertyId_propertySubscriptionPlanId: {
            propertyId: metaData.propertyId,
            propertySubscriptionPlanId: metaData.propertySubscriptionPlanId,
          },
        },
        data: {
          isActive: this.mapStripeStatus(subscription.status) === 'ACTIVE',
        },
      });

      if (invoice.amount_paid > 0) {
        await tx.payment.create({
          data: {
            amount: invoice.amount_paid / 100,
            currency: invoice.currency,
            paymentDate: new Date(invoice.created * 1000),
            propertySubscritionId: propertySubscriptionId,
            paymentStatus: 'SUCCEEDED',
            type: 'PROPERTY',
          },
        });
      }
    });

    this.logger.warn(
      `💰 Payment recorded for customer subscription ${propertySubscriptionId}, status: ${subscription.status}`,
    );
  }

  /** ✅ Payment failed */
  async handlePaymentFailed(event: Stripe.Event) {
    const invoice = event.data.object as Stripe.Invoice;
    const stripeSubscriptionId =
      invoice.parent.subscription_details.subscription;
    if (!stripeSubscriptionId) return;

    const { propertySubscriptionId, subscription } =
      await this.getSubscriptionWithSubcriptionId(
        stripeSubscriptionId as string,
      );
    if (!propertySubscriptionId) {
      this.logger.warn(
        '❌ No Customer SubscriptionId on failed payment subscription',
      );
      return;
    }
    await this.prisma.propertySubscription.update({
      where: { id: propertySubscriptionId },
      data: {
        subscriptionStatus: 'PAST_DUE',
        expiresAt: this.toDateOrNull(
          subscription.items.data[0].current_period_end,
        ),
      },
    });

    this.logger.warn(
      `⚠️ Payment failed for Property subscription ${propertySubscriptionId}, invoice: ${invoice.id}`,
    );
  }

  /** ✅ Subscription status change */
  async handlepropertySubscriptionStatusChange(event: Stripe.Event) {
    const subscription = event.data.object as Stripe.Subscription;
    const propertySubscriptionId =
      subscription.metadata?.propertySubscriptionId;
    if (!propertySubscriptionId) return;

    await this.prisma.propertySubscription.update({
      where: { id: propertySubscriptionId },
      data: { subscriptionStatus: this.mapStripeStatus(subscription.status) },
    });

    console.warn(
      `🔄 Subscription ${subscription.id} → status ${subscription.status}`,
    );
  }

  /** ✅ Subscription deleted */
  async handlepropertySubscriptionDeleted(event: Stripe.Event) {
    const subscription = event.data.object as Stripe.Subscription;
    const propertySubscriptionId =
      subscription.metadata?.propertySubscriptionId;
    const metaData =
      subscription.metadata as IPropertySubscriptionStripeMetaData;
    if (!propertySubscriptionId) return;

    await this.prisma.propertySubscriptionHistory.update({
      where: {
        propertyId_propertySubscriptionPlanId: {
          propertyId: metaData.propertyId,
          propertySubscriptionPlanId: metaData.propertySubscriptionPlanId,
        },
      },
      data: {
        isActive: false,
        propertySubscription: { update: { subscriptionStatus: 'CANCELED' } },
      },
    });

    console.warn(
      `🛑 Customer ${propertySubscriptionId} subscription ${subscription.id} cancelled`,
    );
  }

  /** ✅ Status mapper */
  private mapStripeStatus(stripeStatus: string): SubscriptionStatus {
    switch (stripeStatus) {
      case 'trialing':
        return 'TRIALING';
      case 'active':
        return 'ACTIVE';
      case 'past_due':
        return 'PAST_DUE';
      case 'unpaid':
        return 'UNPAID';
      case 'canceled':
        return 'CANCELED';
      case 'incomplete':
      case 'incomplete_expired':
        return 'PENDING';
      default:
        console.warn(`❓ Unknown Stripe status: ${stripeStatus}`);
        return 'PENDING';
    }
  }

  private toDateOrNull(timestamp: number | null): Date | null {
    return timestamp ? new Date(timestamp * 1000) : null;
  }
}
