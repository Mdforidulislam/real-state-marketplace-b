import { Module } from '@nestjs/common';
import { BrokerFirmSubscriptionService } from './broker-firm-subscription.service';
import { BrokerFirmSubscriptionController } from './broker-firm-subscription.controller';
import { BrokerFirmUtilsService } from './broker-firm.subscription.utils';

@Module({
  controllers: [BrokerFirmSubscriptionController],
  providers: [BrokerFirmSubscriptionService, BrokerFirmUtilsService],
})
export class BrokerFirmSubscriptionModule {}
