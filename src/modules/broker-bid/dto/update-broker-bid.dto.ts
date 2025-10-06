import { PartialType } from '@nestjs/mapped-types';
import { CreateBrokerBidDto } from './create-broker-bid.dto';

export class UpdateBrokerBidDto extends PartialType(CreateBrokerBidDto) {}
