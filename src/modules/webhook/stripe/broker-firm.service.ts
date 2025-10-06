import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/helper/prisma.service';
import Stripe from 'stripe';
import { StripeService } from '@/helper/stripe/stripe.service';
import { SubscriptionStatus } from '@prisma/client';
import { ConfigService } from '@/config/config.service';

@Injectable()
export class BrokerFirmSubcriptionWebhookService {
  private readonly logger = new Logger(
    BrokerFirmSubcriptionWebhookService.name,
  );
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private stripeService: StripeService,
  ) {}
  /** ---------------- Helpers ---------------- */
  private async getSubscription(subscriptionId: string) {
    return this.stripeService.stripe.subscriptions.retrieve(subscriptionId);
  }
  private ensureBrokerFirmId(
    metadata: Stripe.Metadata | null | undefined,
  ): string | null {
    const brokerFirmId = metadata?.brokerFirmId ?? null;
    if (!brokerFirmId) {
      console.warn('❌ No brokerFirmId provided in subscription metadata');
    }
    return brokerFirmId;
  }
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
  /** ---------------- Handlers ---------------- */
  async handleCheckoutSessionCompleted(event: Stripe.Event) {
    const session = event.data.object as Stripe.Checkout.Session;
    const brokerFirmId = this.ensureBrokerFirmId(session.metadata);

    if (!brokerFirmId || !session.client_reference_id) return;

    await this.prisma.brokerFirmSubscription.update({
      where: { id: session.client_reference_id },
      data: { stripeCustomerId: session.customer as string },
    });

    console.log(
      `✅ Checkout completed → subscription ${session.client_reference_id} linked with customer ${session.customer}`,
    );
  }
  async handleInvoicePaid(event: Stripe.Event) {
    const invoice = event.data.object as Stripe.Invoice;
    const stripeSubcriptionId =
      invoice.parent.subscription_details.subscription;
    if (!stripeSubcriptionId) return;

    const stripeSub = await this.getSubscription(stripeSubcriptionId as string);
    const brokerFirmId = this.ensureBrokerFirmId(stripeSub.metadata);
    if (!brokerFirmId || !invoice.customer) return;

    const dbSub = await this.prisma.brokerFirmSubscription.findFirst({
      where: { stripeCustomerId: invoice.customer as string },
    });
    if (!dbSub) {
      console.warn(
        `❌ No brokerFirmSubscription found for customer ${invoice.customer}`,
      );
      return;
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.brokerFirmSubscription.update({
        where: { id: dbSub.id },
        data: {
          stripeSubscriptionId: stripeSub.id,
          subscriptionStatus: this.mapStripeStatus(stripeSub.status),
          expiresAt: this.toDateOrNull(
            stripeSub.items.data[0].current_period_end,
          ),
        },
      });

      await tx.payment.create({
        data: {
          amount: invoice.amount_paid / 100,
          currency: invoice.currency,
          paymentDate: new Date(invoice.created * 1000),
          brokerFirmSubscriptionId: dbSub.id,
          paymentStatus: 'SUCCEEDED',
          type: 'BROKER_FIRM',
        },
      });
    });

    console.log(
      `💰 Payment recorded → subscription ${dbSub.id}, expires ${stripeSub.cancel_at ?? 'N/A'}`,
    );
  }
  async handlePaymentFailed(event: Stripe.Event) {
    const invoice = event.data.object as Stripe.Invoice;
    const stripeSubcriptionId =
      invoice.parent.subscription_details.subscription;
    if (!stripeSubcriptionId) return;
    if (!stripeSubcriptionId || !invoice.customer) return;

    const stripeSub = await this.getSubscription(stripeSubcriptionId as string);
    const brokerFirmId = this.ensureBrokerFirmId(stripeSub.metadata);
    if (!brokerFirmId) return;

    const dbSub = await this.prisma.brokerFirmSubscription.findFirst({
      where: { stripeCustomerId: invoice.customer as string },
    });
    if (!dbSub) return;

    await this.prisma.brokerFirmSubscription.update({
      where: { id: dbSub.id },
      data: { subscriptionStatus: 'PAST_DUE' },
    });

    console.warn(
      `⚠️ Payment failed → subscription ${dbSub.id}, invoice ${invoice.id}`,
    );
  }
  async handleSubscriptionStatusChange(event: Stripe.Event) {
    const stripeSub = event.data.object as Stripe.Subscription;
    const brokerFirmId = this.ensureBrokerFirmId(stripeSub.metadata);
    if (!brokerFirmId) return;

    await this.prisma.brokerFirmSubscription.update({
      where: { brokerFirmId },
      data: {
        stripeSubscriptionId: stripeSub.id,
        subscriptionStatus: this.mapStripeStatus(stripeSub.status),
        expiresAt: this.toDateOrNull(stripeSub.cancel_at),
      },
    });

    console.log(`🔄 Subscription ${stripeSub.id} → status ${stripeSub.status}`);
    console.dir({ messg: '➡️➡️subcrition', stripeSub }, { depth: 100 });
  }
  async handleSubscriptionDeleted(event: Stripe.Event) {
    const stripeSub = event.data.object as Stripe.Subscription;
    const brokerFirmId = this.ensureBrokerFirmId(stripeSub.metadata);
    if (!brokerFirmId) return;

    await this.prisma.brokerFirmSubscription.update({
      where: { brokerFirmId },
      data: {
        subscriptionStatus: 'CANCELED',
        expiresAt: this.toDateOrNull(stripeSub.ended_at),
      },
    });

    console.log(`🛑 Subscription ${stripeSub.id} canceled`);
  }
}
