import { BuyerBidStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateBuyerBidDto {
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

  @IsEnum(BuyerBidStatus)
  status: BuyerBidStatus = BuyerBidStatus.SUBMITTED;

  @IsOptional()
  @IsUUID()
  selectedBuyerId?: string;
}
