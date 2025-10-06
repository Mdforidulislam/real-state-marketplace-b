import { Module } from '@nestjs/common';
import { PropertySubscriptionPlanPriceService } from './property-subscription-plan-price.service';
import { PropertySubscriptionPlanPriceController } from './property-subscription-plan-price.controller';

@Module({
  controllers: [PropertySubscriptionPlanPriceController],
  providers: [PropertySubscriptionPlanPriceService],
})
export class PropertySubscriptionPlanPriceModule {}
