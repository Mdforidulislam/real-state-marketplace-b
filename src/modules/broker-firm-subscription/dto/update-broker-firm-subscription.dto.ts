import { PartialType } from '@nestjs/swagger';
import { CreateBrokerFirmSubscriptionDto } from './create-broker-firm-subscription.dto';

export class UpdateBrokerFirmSubscriptionDto extends PartialType(
  CreateBrokerFirmSubscriptionDto,
) {}
