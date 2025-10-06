import { PartialType } from '@nestjs/swagger';
import { CreateBrokerFirmSubscriptionPlanDto } from './create-broker-firm-subscription-plan.dto';

export class UpdateBrokerFirmSubscriptionPlanDto extends PartialType(
  CreateBrokerFirmSubscriptionPlanDto,
) {}
