// import {
//   Controller,
//   Post,
//   HttpStatus,
//   Req,
//   RawBody,
//   Logger,
// } from '@nestjs/common';

// import { ResponseService } from '@/utils/response';
// import { Request } from 'express';
// import { Public } from '../auth/auth.decorator';
// import { ConfigService } from '@nestjs/config';
// import { StripeService } from '@/helper/stripe/stripe.service';
// import { ApiError } from '@/utils/api_error';
// import { BrokerFirmSubcriptionWebhookService } from './broker-firm.service';
// import Stripe from 'stripe';
// import { ISubscriptionSection } from '@/interface/common';
// import { PropertySubscriptionWebhookService } from './property-subscription.service';
// import { PropertyBoostingWebhookService } from './property-boosting.service';

// @Controller('webhook')
// export class WebhookController {
//   private readonly logger = new Logger(WebhookController.name);

//   constructor(
//     private stripeService: StripeService,
//     private config: ConfigService,
//     private brokerFirm: BrokerFirmSubcriptionWebhookService,
//     private property: PropertySubscriptionWebhookService,
//     private boostingProperty: PropertyBoostingWebhookService,
//   ) {}

//   @Post('stripe')
//   @Public()
//   async webhook(@Req() req: Request, @RawBody() rawBody: Buffer) {
//     const sig = req.headers['stripe-signature'] as string;
//     const webhookSecret = this.config.get('STRIPE_WEBHOOK_SECRET');

//     try {
//       // Critical: Must use raw body (not req.body) for signature verification
//       const event = this.stripeService.stripe.webhooks.constructEvent(
//         rawBody,
//         sig,
//         webhookSecret,
//       );

//       const section = this.extractMetadataSection(event);
//       switch (event.type) {
//         case 'checkout.session.completed':
//           switch (section) {
//             case 'BROKER_FIRM_SUBSCRIPTION':
//               await this.brokerFirm.handleCheckoutSessionCompleted(event);
//               break;
//             case 'CUSTOMER_SUBSCRIPTION':
//               this.property.handleCheckoutSessionCompleted(event);
//               break;
//             case 'PROPERTY_BOOSTING':
//               this.boostingProperty.handleCheckoutSessionCompleted(event);
//               break;
//           }

//           break;
//         case 'invoice.paid':
//           switch (section) {
//             case 'BROKER_FIRM_SUBSCRIPTION':
//               await this.brokerFirm.handleInvoicePaid(event);
//               break;
//             case 'CUSTOMER_SUBSCRIPTION':
//               this.property.handleInvoicePaid(event);
//               break;
//             case 'PROPERTY_BOOSTING':
//               this.boostingProperty.handleInvoicePaid(event);
//               break;
//           }
//           break;
//         case 'invoice.payment_failed':
//           switch (section) {
//             case 'BROKER_FIRM_SUBSCRIPTION':
//               await this.brokerFirm.handlePaymentFailed(event);
//               break;
//             case 'CUSTOMER_SUBSCRIPTION':
//               this.property.handlePaymentFailed(event);
//               break;
//             case 'PROPERTY_BOOSTING':
//               this.boostingProperty.handlePaymentFailed(event);
//               break;
//           }
//           break;
//         case 'customer.subscription.created':
//           switch (section) {
//             case 'BROKER_FIRM_SUBSCRIPTION':
//               console.log('...customer created...');
//               break;
//             case 'CUSTOMER_SUBSCRIPTION':
//               console.log('...customer created...');
//               break;
//             case 'PROPERTY_BOOSTING':
//               console.log('...customer created...');
//               break;
//           }
//           break;
//         case 'customer.subscription.updated':
//           switch (section) {
//             case 'BROKER_FIRM_SUBSCRIPTION':
//               await this.brokerFirm.handleSubscriptionStatusChange(event);
//               break;
//             case 'CUSTOMER_SUBSCRIPTION':
//               this.property.handlepropertySubscriptionStatusChange(event);
//               break;
//             case 'PROPERTY_BOOSTING':
//               this.boostingProperty.handleBoostingStatusChange(event);
//               break;
//           }
//           break;
//         case 'customer.subscription.deleted':
//           switch (section) {
//             case 'BROKER_FIRM_SUBSCRIPTION':
//               await this.brokerFirm.handleSubscriptionDeleted(event);
//               break;
//             case 'CUSTOMER_SUBSCRIPTION':
//               this.property.handlepropertySubscriptionDeleted(event);
//               break;
//             case 'PROPERTY_BOOSTING':
//               this.boostingProperty.handleCheckoutSessionCompleted(event);
//               break;
//           }
//           break;
//         default:
//           this.logger.warn(`Unhandled event type: ${event.type}`);
//       }

//       //   await this.propertyBoostingService.handleStripeWebhook(event);
//       return ResponseService.formatResponse({
//         statusCode: HttpStatus.OK,
//         message: `successfully`,
//       });
//     } catch (err) {
//       console.error('Stripe webhook verification failed:', {
//         error: err.message,
//         signature: sig,
//         endpointSecret: webhookSecret ? 'REDACTED' : 'MISSING',
//       });
//       throw new ApiError(
//         HttpStatus.BAD_REQUEST,
//         `Webhook Error: ${err.message}`,
//       );
//     }
//   }

//   private extractMetadataSection(
//     event: Stripe.Event,
//   ): ISubscriptionSection | null {
//     let section: any | null;

//     switch (event.type) {
//       // Checkout Session
//       case 'checkout.session.completed':
//       case 'checkout.session.async_payment_succeeded':
//       case 'checkout.session.async_payment_failed':
//         section =
//           (event.data.object as Stripe.Checkout.Session).metadata.section ??
//           null;
//         break;

//       // Invoices (might not always contain metadata directly, but payment intent / subscription may)
//       case 'invoice.paid':
//       case 'invoice.payment_failed':
//       case 'invoice.payment_succeeded':
//         section =
//           (event.data.object as Stripe.Invoice).parent.subscription_details
//             .metadata.section ?? null;
//         break;

//       // Subscription lifecycle
//       case 'customer.subscription.created':
//       case 'customer.subscription.updated':
//       case 'customer.subscription.deleted':
//         section =
//           (event.data.object as Stripe.Subscription).metadata.section ?? null;
//         break;

//       // Fallback (try common object structure)
//       default:
//         section = null;
//         break;
//     }

//     if (!section) {
//       this.logger.warn(`⚠️ No section found in event ${event.type}`);
//     }

//     return section;
//   }
// }

import {
  Controller,
  Post,
  Req,
  RawBody,
  HttpCode,
  Logger,
} from '@nestjs/common';
import { Request } from 'express';
import { Public } from '../auth/auth.decorator';
import { StripeService } from '@/helper/stripe/stripe.service';
import Stripe from 'stripe';
import { BrokerFirmSubcriptionWebhookService } from './stripe/broker-firm.service';
import { PropertySubscriptionWebhookService } from './stripe/property-subscription.service';
import { PropertyBoostingWebhookService } from './stripe/property-boosting.service';
import { ConfigService } from '@/config/config.service';

// Define valid section values - CRITICAL for security
const VALID_SECTIONS = [
  'BROKER_FIRM_SUBSCRIPTION',
  'CUSTOMER_SUBSCRIPTION',
  'PROPERTY_BOOSTING',
] as const;

type WebhookSection = (typeof VALID_SECTIONS)[number];

/**
 * Webhook Controller - Single entry point for all Stripe events
 *
 * SECURITY NOTE: Even with a single webhook secret, section validation is critical
 * to prevent data corruption and ensure proper event routing.
 *
 * PRODUCTION NOTE: Always return 200 for permanent errors to prevent Stripe retries
 */
@Controller('webhook')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  // Track which event types we actively handle
  private readonly HANDLED_EVENT_TYPES = new Set([
    'checkout.session.completed',
    'invoice.paid',
    'invoice.payment_failed',
    'customer.subscription.created',
    'customer.subscription.updated',
    'customer.subscription.deleted',
  ]);

  constructor(
    private readonly stripeService: StripeService,
    private readonly config: ConfigService,
    private readonly brokerFirm: BrokerFirmSubcriptionWebhookService,
    private readonly property: PropertySubscriptionWebhookService,
    private readonly boosting: PropertyBoostingWebhookService,
  ) {}

  /**
   * Main webhook entry point
   *
   * @remarks
   * - Always returns 200 status (critical for Stripe webhook reliability)
   * - Processes events through a secure pipeline:
   *   1. Signature verification
   *   2. Section extraction and validation
   *   3. Event routing to appropriate service
   *
   * @param req - Express request object
   * @param rawBody - Raw request body for signature verification
   */
  @Post('stripe')
  @Public()
  @HttpCode(200)
  async handleStripeWebhook(
    @Req() req: Request,
    @RawBody() rawBody: Buffer,
  ): Promise<void> {
    const signature = req.headers['stripe-signature'] as string;
    const start = Date.now();
    let event: Stripe.Event | null = null;

    try {
      // 1. VERIFY SIGNATURE - Security critical (MUST happen first)
      event = this.verifySignature(rawBody, signature);

      // 2. EXTRACT & VALIDATE SECTION - Business logic safety
      const section = this.extractSection(event);

      // 3. PROCESS EVENT - Only if section is valid
      if (section) {
        await this.routeEventToService(section, event);
      }

      // 4. LOG SUCCESS - For monitoring and debugging
      this.logger.log('Webhook processed successfully', {
        eventId: event.id,
        eventType: event.type,
        section: section || 'N/A',
        processingTime: `${Date.now() - start}ms`,
        status: 'success',
      });
    } catch (error) {
      // Handle error while preserving context
      this.handleWebhookError(
        error,
        signature,
        Date.now() - start,
        req,
        event?.id,
        event?.type,
      );
      throw error; // Let global exception filter handle HTTP response
    }
  }

  // ======================
  // PRIVATE: SECURITY LAYER
  // ======================

  /**
   * Verify Stripe webhook signature
   *
   * @param rawBody - Raw request body
   * @param signature - Stripe signature header
   * @returns Parsed Stripe event
   * @throws Error if verification fails
   */
  private verifySignature(rawBody: Buffer, signature: string): Stripe.Event {
    const webhookSecret = this.config.get('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) {
      this.logger.error('STRIPE_WEBHOOK_SECRET is not configured');
      throw new Error('Webhook secret configuration error');
    }

    try {
      return this.stripeService.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret,
      );
    } catch (err) {
      // this.logger.error('Webhook signature verification failed', {
      //   error: err.message,
      //   hasSecret: !!webhookSecret,
      //   timestamp: new Date().toISOString(),
      // });
      throw new Error(`Invalid signature: ${err.message}`);
    }
  }

  // ======================
  // PRIVATE: ROUTING LAYER
  // ======================

  /**
   * Extract and validate section from event metadata
   *
   * @param event - Stripe event
   * @returns Valid section or null if invalid
   */
  private extractSection(event: Stripe.Event): WebhookSection | null {
    try {
      const metadata = this.extractMetadata(event);
      const section = metadata.section;

      // Skip validation for events we don't handle
      if (!this.HANDLED_EVENT_TYPES.has(event.type)) {
        return null;
      }

      if (!section) {
        this.logger.warn('Missing section metadata', {
          eventId: event.id,
          eventType: event.type,
          metadataKeys: Object.keys(metadata),
        });
        return null;
      }

      // CRITICAL: Validate section is one of our known values
      if (!VALID_SECTIONS.includes(section as any)) {
        this.logger.warn('Invalid section metadata', {
          eventId: event.id,
          eventType: event.type,
          section,
          validSections: VALID_SECTIONS,
        });
        return null;
      }

      return section as WebhookSection;
    } catch (error) {
      this.logger.error('Failed to extract section from event', {
        eventId: event.id,
        eventType: event.type,
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }

  /**
   * Safely extract metadata from different event types
   *
   * @param event - Stripe event
   * @returns Metadata object (never null)
   */
  private extractMetadata(event: Stripe.Event): Record<string, string> {
    try {
      switch (event.type) {
        case 'checkout.session.completed':
        case 'checkout.session.async_payment_succeeded':
        case 'checkout.session.async_payment_failed':
          return (event.data.object as Stripe.Checkout.Session).metadata || {};

        case 'invoice.paid':
        case 'invoice.payment_failed':
        case 'invoice.payment_succeeded':
          return (
            (event.data.object as Stripe.Invoice).parent.subscription_details
              .metadata || {}
          );

        case 'customer.subscription.created':
        case 'customer.subscription.updated':
        case 'customer.subscription.deleted':
          return (event.data.object as Stripe.Subscription).metadata || {};

        default:
          return {};
      }
    } catch (error) {
      this.logger.error('Failed to extract metadata', {
        eventId: event.id,
        eventType: event.type,
        error: error instanceof Error ? error.message : String(error),
      });
      return {};
    }
  }

  /**
   * Route event to appropriate service based on section
   *
   * @param section - Validated section
   * @param event - Stripe event
   */
  private async routeEventToService(
    section: WebhookSection,
    event: Stripe.Event,
  ): Promise<void> {
    console.log('➡️➡️event✅:', event.type);
    switch (event.type) {
      case 'checkout.session.completed':
        await this.handleCheckoutSession(section, event);
        break;

      case 'invoice.paid':
        await this.handleInvoicePaid(section, event);
        break;

      case 'invoice.payment_failed':
        await this.handlePaymentFailed(section, event);
        break;

      case 'customer.subscription.created':
        // Optional: handle creation if needed
        this.logger.verbose('Subscription created event received', {
          eventId: event.id,
          section,
        });
        break;

      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdated(section, event);
        break;

      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(section, event);
        break;

      default:
        if (this.HANDLED_EVENT_TYPES.has(event.type)) {
          this.logger.error('Unhandled event type in routing', {
            eventId: event.id,
            eventType: event.type,
            section,
          });
        }
    }
  }

  // ======================
  // PRIVATE: EVENT HANDLERS
  // ======================

  private async handleCheckoutSession(
    section: WebhookSection,
    event: Stripe.Event,
  ): Promise<void> {
    switch (section) {
      case 'BROKER_FIRM_SUBSCRIPTION':
        await this.brokerFirm.handleCheckoutSessionCompleted(event);
        break;

      case 'CUSTOMER_SUBSCRIPTION':
        await this.property.handleCheckoutSessionCompleted(event);
        break;

      case 'PROPERTY_BOOSTING':
        await this.boosting.handleCheckoutSessionCompleted(event);
        break;
    }
  }

  private async handleInvoicePaid(
    section: WebhookSection,
    event: Stripe.Event,
  ): Promise<void> {
    switch (section) {
      case 'BROKER_FIRM_SUBSCRIPTION':
        await this.brokerFirm.handleInvoicePaid(event);
        break;

      case 'CUSTOMER_SUBSCRIPTION':
        await this.property.handleInvoicePaid(event);
        break;

      case 'PROPERTY_BOOSTING':
        await this.boosting.handleInvoicePaid(event);
        break;
    }
  }

  private async handlePaymentFailed(
    section: WebhookSection,
    event: Stripe.Event,
  ): Promise<void> {
    switch (section) {
      case 'BROKER_FIRM_SUBSCRIPTION':
        await this.brokerFirm.handlePaymentFailed(event);
        break;

      case 'CUSTOMER_SUBSCRIPTION':
        await this.property.handlePaymentFailed(event);
        break;

      case 'PROPERTY_BOOSTING':
        await this.boosting.handlePaymentFailed(event);
        break;
    }
  }

  private async handleSubscriptionUpdated(
    section: WebhookSection,
    event: Stripe.Event,
  ): Promise<void> {
    switch (section) {
      case 'BROKER_FIRM_SUBSCRIPTION':
        await this.brokerFirm.handleSubscriptionStatusChange(event);
        break;

      case 'CUSTOMER_SUBSCRIPTION':
        await this.property.handlepropertySubscriptionStatusChange(event);
        break;

      case 'PROPERTY_BOOSTING':
        await this.boosting.handleBoostingStatusChange(event);
        break;
    }
  }

  private async handleSubscriptionDeleted(
    section: WebhookSection,
    event: Stripe.Event,
  ): Promise<void> {
    switch (section) {
      case 'BROKER_FIRM_SUBSCRIPTION':
        await this.brokerFirm.handleSubscriptionDeleted(event);
        break;

      case 'CUSTOMER_SUBSCRIPTION':
        await this.property.handlepropertySubscriptionDeleted(event);
        break;

      case 'PROPERTY_BOOSTING':
        await this.boosting.handleBoostingSubscriptionDeleted(event);
        break;
    }
  }

  // ======================
  // PRIVATE: ERROR HANDLING
  // ======================

  /**
   * Handle webhook errors with appropriate response strategy
   *
   * @param error - Error object
   * @param signature - Stripe signature header
   * @param processingTime - Time taken to process
   * @param req - Express request
   * @param eventId - Stripe event ID (if available)
   * @param eventType - Stripe event type (if available)
   */
  private handleWebhookError(
    error: unknown,
    signature: string,
    processingTime: number,
    req: Request,
    eventId?: string,
    eventType?: string,
  ): void {
    const baseContext = {
      signature,
      processingTime: `${processingTime}ms`,
      timestamp: new Date().toISOString(),
      clientIp: req.ip,
      eventId: eventId || 'unknown',
      eventType: eventType || 'unknown',
    };

    // 1. Signature verification failures - return 200 to prevent retries
    if (error instanceof Error && error.message.includes('Invalid signature')) {
      this.logger.warn('Invalid webhook signature', {
        ...baseContext,
        error: error.message,
      });
      return;
    }

    // 2. Permanent errors - return 200 to prevent retries
    if (
      error instanceof Error &&
      (error.message.includes('Invalid section metadata') ||
        error.message.includes('Missing section metadata'))
    ) {
      this.logger.warn('Invalid section metadata - permanent error', {
        ...baseContext,
        error: error.message,
      });
      return;
    }

    // 3. Temporary errors - let Stripe retry
    this.logger.error('Webhook processing failed (will retry)', {
      ...baseContext,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
  }
}
