import { PartialType } from '@nestjs/mapped-types';
import { CreateBrokerFirmDto } from './create-broker-firm.dto';

export class UpdateBrokerFirmDto extends PartialType(CreateBrokerFirmDto) {}
