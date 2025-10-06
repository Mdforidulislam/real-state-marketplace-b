import { PartialType } from '@nestjs/swagger';
import { CreatePropertySubscriptionPlanPriceDto } from './create-property-subscription-plan-price.dto';

export class UpdatePropertySubscriptionPlanPriceDto extends PartialType(
  CreatePropertySubscriptionPlanPriceDto,
) {}
