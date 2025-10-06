import { PartialType } from '@nestjs/swagger';
import { CreatePropertyBoostingPlanDto } from './create-property-boosting-plan.dto';

export class UpdatePropertyBoostingPlanDto extends PartialType(
  CreatePropertyBoostingPlanDto,
) {}
