import { PartialType } from '@nestjs/swagger';
import { CreateBankidDto } from './create-bankid.dto';

export class UpdateBankidDto extends PartialType(CreateBankidDto) {}
