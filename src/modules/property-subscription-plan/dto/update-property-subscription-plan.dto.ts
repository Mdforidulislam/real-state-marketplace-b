import { PartialType } from '@nestjs/swagger';
import { CreatePropertySubscriptionPlanDto } from './create-property-subscription-plan.dto';

export class UpdatePropertySubscriptionPlanDto extends PartialType(
  CreatePropertySubscriptionPlanDto,
) {}
