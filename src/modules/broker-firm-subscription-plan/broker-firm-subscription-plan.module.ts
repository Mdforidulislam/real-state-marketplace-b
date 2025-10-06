import { Module } from '@nestjs/common';
import { BrokerFirmSubscriptionPlanService } from './broker-firm-subscription-plan.service';
import { BrokerFirmSubscriptionPlanController } from './broker-firm-subscription-plan.controller';

@Module({
  controllers: [BrokerFirmSubscriptionPlanController],
  providers: [BrokerFirmSubscriptionPlanService],
})
export class BrokerFirmSubscriptionPlanModule {}
