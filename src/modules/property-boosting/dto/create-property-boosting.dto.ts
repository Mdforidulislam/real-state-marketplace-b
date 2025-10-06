import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { AdvertiseStatus } from '@prisma/client';

export class CreatePropertyBoostingDto {
  @IsUUID()
  propertyId: string;

  @IsOptional()
  @IsUUID()
  brokerId?: string;

  @IsOptional()
  @IsUUID()
  brokerFirmId?: string;

  @IsOptional()
  @IsUUID()
  customerId?: string;

  @IsUUID()
  propertySubscriptionPlanId: string;

  @IsOptional()
  @IsString()
  stripeCustomerId?: string;

  @IsEnum(AdvertiseStatus)
  @IsOptional()
  status?: AdvertiseStatus;
  @IsUUID()
  propertyBoostingPlanId: string;
}
