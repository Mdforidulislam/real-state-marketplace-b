import { PartialType } from '@nestjs/swagger';
import { CreatePropertyBoostingDto } from './create-property-boosting.dto';

export class UpdatePropertyBoostingDto extends PartialType(
  CreatePropertyBoostingDto,
) {}
