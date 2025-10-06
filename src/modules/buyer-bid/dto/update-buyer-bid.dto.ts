import { PartialType } from '@nestjs/swagger';
import { CreateBuyerBidDto } from './create-buyer-bid.dto';

export class UpdateBuyerBidDto extends PartialType(CreateBuyerBidDto) {}
