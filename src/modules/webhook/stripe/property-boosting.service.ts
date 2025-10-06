import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/helper/prisma.service';
import Stripe from 'stripe';
import { StripeService } from '@/helper/stripe/stripe.service';
import { BoostingStatus } from '@prisma/client';
import { ConfigService } from '@/config/config.service';

@Injectable()
export class PropertyBoostingWebhookService {
  private readonly logger = new Logger(PropertyBoostingWebhookService.name);

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private stripeService: StripeService,
  ) {}

  /** ✅ Utility to fetch subscription + boostingId */
  private async getSubscriptionWithBoostingId(
    subscriptionId: string,
  ): Promise<{ subscription: Stripe.Subscription; boostingId: string | null }> {
    const subscription =
      await this.stripeService.stripe.subscriptions.retrieve(subscriptionId);
    return {
      subscription,
      boostingId: subscription.metadata?.boostingId ?? null,
    };
  }

  /** ✅ Checkout session completed */
  async handleCheckoutSessionCompleted(event: Stripe.Event) {
    const session = event.data.object as Stripe.Checkout.Session;
    const boostingId = session.metadata?.boostingId;
    if (!boostingId) {
      console.warn('❌ Missing boostingId or client_reference_id in session');
      return;
    }

    // End subscription at period end
    await this.stripeService.stripe.subscriptions.update(
      session.subscription as string,
      {
        cancel_at_period_end: true,
      },
    );

    // Update propertyBoosting with customerId
    await this.prisma.propertyBoosting.update({
      where: { id: session.client_reference_id },
      data: { stripeCustomerId: session.customer as string },
    });

    console.log(
      `✅ Boosting ${boostingId} linked with customer ${session.customer}`,
    );
  }

  /** ✅ Invoice paid */
  async handleInvoicePaid(event: Stripe.Event) {
    const invoice = event.data.object as Stripe.Invoice;
    const stripeSubscriptionId =
      invoice.parent.subscription_details.subscription;
    if (!stripeSubscriptionId) return;

    const { subscription, boostingId } =
      await this.getSubscriptionWithBoostingId(stripeSubscriptionId as string);
    if (!boostingId) {
      console.warn('❌ No boostingId on invoice subscription');
      return;
    }

    const propertyBoosting = await this.prisma.propertyBoosting.findUnique({
      where: { id: boostingId },
    });
    if (!propertyBoosting) {
      console.warn(`❌ No propertyBoosting found for boostingId ${boostingId}`);
      return;
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.propertyBoosting.update({
        where: { id: boostingId },
        data: {
          status: this.mapStripeStatus(subscription.status),
          startDate: this.toDateOrNull(
            subscription.items.data[0].current_period_start,
          ),
          endDate: this.toDateOrNull(
            subscription.items.data[0].current_period_end,
          ),
        },
      });

      await tx.payment.create({
        data: {
          amount: invoice.amount_paid / 100,
          currency: invoice.currency,
          paymentDate: new Date(invoice.created * 1000),
          propertyBoostingId: boostingId,
          paymentStatus: 'SUCCEEDED',
          type: 'BOOSTING',
        },
      });
    });

    console.warn(
      `💰 Payment recorded for boosting ${boostingId}, status: ${subscription.status}`,
    );
  }

  /** ✅ Payment failed */
  async handlePaymentFailed(event: Stripe.Event) {
    const invoice = event.data.object as Stripe.Invoice;
    const stripeSubscriptionId =
      invoice.parent.subscription_details.subscription;
    if (!stripeSubscriptionId) return;

    const { boostingId } = await this.getSubscriptionWithBoostingId(
      stripeSubscriptionId as string,
    );
    if (!boostingId) {
      console.warn('❌ No boostingId on failed payment subscription');
      return;
    }

    await this.prisma.propertyBoosting.update({
      where: { id: boostingId },
      data: {
        status: 'PAST_DUE',
        propertySubscription: {
          update: {
            subscriptionStatus: 'PAST_DUE',
          },
        },
      },
    });

    console.warn(
      `⚠️ Payment failed for boosting ${boostingId}, invoice: ${invoice.id}`,
    );
  }

  /** ✅ Subscription status change */
  async handleBoostingStatusChange(event: Stripe.Event) {
    const subscription = event.data.object as Stripe.Subscription;
    const boostingId = subscription.metadata?.boostingId;
    if (!boostingId) return;

    await this.prisma.propertyBoosting.update({
      where: { id: boostingId },
      data: {
        status: this.mapStripeStatus(subscription.status),
        propertySubscription: {
          update: {
            subscriptionStatus: this.mapStripeStatus(subscription.status),
          },
        },
      },
    });

    console.log(
      `🔄 Subscription ${subscription.id} → status ${subscription.status}`,
    );
  }

  /** ✅ Subscription deleted */
  async handleBoostingSubscriptionDeleted(event: Stripe.Event) {
    const subscription = event.data.object as Stripe.Subscription;
    const boostingId = subscription.metadata?.boostingId;
    if (!boostingId) return;

    await this.prisma.propertyBoosting.update({
      where: { id: boostingId },
      data: {
        status: 'CANCELED',
        propertySubscription: {
          update: {
            subscriptionStatus: 'CANCELED',
          },
        },
      },
    });

    console.warn(
      `🛑 Boosting ${boostingId} subscription ${subscription.id} cancelled`,
    );
  }

  /** ✅ Status mapper */
  private mapStripeStatus(stripeStatus: string): BoostingStatus {
    switch (stripeStatus) {
      //   case 'trialing':
      //     return 'TRIALING';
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
