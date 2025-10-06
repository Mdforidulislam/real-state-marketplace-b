import {
  IsUUID,
  IsString,
  IsOptional,
  IsNumber,
  IsEnum,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';
import { BrokerBidStatus, BrokerBidType } from '@prisma/client';

export class CreateBrokerBidDto {
  @IsUUID()
  @IsNotEmpty()
  propertyId: string;

  @IsNumber()
  @Type(() => Number)
  price: number;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(BrokerBidType)
  type: string = BrokerBidType.PERCENTAGE;

  @IsEnum(BrokerBidStatus)
  status: BrokerBidStatus = BrokerBidStatus.SUBMITTED;

  @IsOptional()
  @IsUUID()
  selectedBrokerId?: string;
}
