import { Module } from '@nestjs/common';
import { WebhookController } from './webhook.controller';
import { BrokerFirmSubcriptionWebhookService } from './stripe/broker-firm.service';
import { PropertyBoostingWebhookService } from './stripe/property-boosting.service';
import { PropertySubscriptionWebhookService } from './stripe/property-subscription.service';

@Module({
  controllers: [WebhookController],
  providers: [
    BrokerFirmSubcriptionWebhookService,
    PropertySubscriptionWebhookService,
    PropertyBoostingWebhookService,
  ],
})
export class WebhookModule {}
