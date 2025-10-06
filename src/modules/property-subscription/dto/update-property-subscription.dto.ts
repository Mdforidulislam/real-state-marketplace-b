import { PartialType } from '@nestjs/swagger';
import { CreatePropertySubscriptionDto } from './create-property-subscription.dto';

export class UpdatePropertySubscriptionDto extends PartialType(
  CreatePropertySubscriptionDto,
) {}
