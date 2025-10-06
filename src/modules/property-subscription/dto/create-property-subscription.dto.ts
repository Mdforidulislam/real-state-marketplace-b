// customer-subscription.dto.ts
import { SubscriptionStatus } from '@prisma/client';
import {
  IsBoolean,
  IsDateString,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreatePropertySubscriptionDto {
  @IsUUID()
  @IsOptional()
  customerId: string;

  @IsString()
  @IsOptional()
  subscriptionStatus?: SubscriptionStatus; // or use enum if you expose SubscriptionStatus

  @IsOptional()
  @IsString()
  stripeCustomerId?: string;

  @IsDateString()
  @IsOptional()
  expiresAt?: string;

  @IsOptional()
  @IsBoolean()
  cancelRequest?: boolean;

  @IsUUID()
  propertyId: string;

  @IsUUID()
  subscriptionPlanPriceId: string;
}
