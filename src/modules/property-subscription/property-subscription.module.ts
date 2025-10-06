import { Module } from '@nestjs/common';
import { PropertySubscriptionController } from './property-subscription.controller';
import { PropertySubscriptionService } from './property-subscription.service';
import { PropertySubscriptionUtils } from './property-subscription.utils';

@Module({
  controllers: [PropertySubscriptionController],
  providers: [PropertySubscriptionService, PropertySubscriptionUtils],
})
export class PropertySubscriptionModule {}
