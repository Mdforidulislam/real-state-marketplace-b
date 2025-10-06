import { PartialType } from '@nestjs/swagger';
import { CreatePropertyAnalyticDto } from './create-property-analytic.dto';

export class UpdatePropertyAnalyticDto extends PartialType(CreatePropertyAnalyticDto) {}
