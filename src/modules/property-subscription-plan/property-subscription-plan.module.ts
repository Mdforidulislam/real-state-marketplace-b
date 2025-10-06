import { Module } from '@nestjs/common';
import { PropertySubscriptionPlanService } from './property-subscription-plan.service';
import { PropertySubscriptionPlanController } from './property-subscription-plan.controller';

@Module({
  controllers: [PropertySubscriptionPlanController],
  providers: [PropertySubscriptionPlanService],
})
export class PropertySubscriptionPlanModule {}
