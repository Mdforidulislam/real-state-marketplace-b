import { PartialType } from '@nestjs/swagger';
import { CreateBankinfoDto } from './create-bankinfo.dto';

export class UpdateBankinfoDto extends PartialType(CreateBankinfoDto) {}
