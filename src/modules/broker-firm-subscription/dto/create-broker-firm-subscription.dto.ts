import {
  IsString,
  IsUUID,
  IsEnum,
  IsOptional,
  IsDate,
  IsBoolean,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';
import { SubscriptionStatus } from '@prisma/client';

// --- Main DTO ---
export class CreateBrokerFirmSubscriptionDto {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  @IsOptional()
  brokerFirmId?: string;

  @IsEnum(SubscriptionStatus)
  @IsOptional()
  subscriptionStatus?: SubscriptionStatus = SubscriptionStatus.ACTIVE;

  @IsString()
  @IsOptional()
  stripeCustomerId?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  expiresAt: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  createdAt?: Date = new Date();

  @IsBoolean()
  @IsOptional()
  cancelRequest?: boolean = false;

  // Foreign key
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  brokerFirmSubscriptionPlanId: string;
}
