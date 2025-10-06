import { IsStripePriceId } from '@/validators/stripe-price-id.validator';
import { PlanName, SubscriptionPlanStatus } from '@prisma/client';
import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  IsEnum,
  Min,
  Validate,
} from 'class-validator';

// Assuming these enums are defined somewhere in your app

export class CreateBrokerFirmSubscriptionPlanDto {
  @IsString()
  @Validate(IsStripePriceId, {
    message:
      'stripePriceId must be a valid Stripe Price ID (e.g., price_1RyNRK2NDdVUG7DQNr7q0LWD)',
  })
  stripePriceId: string;

  @IsOptional()
  @IsEnum(SubscriptionPlanStatus)
  status?: SubscriptionPlanStatus;

  @IsNotEmpty()
  @IsEnum(PlanName)
  planName: PlanName;

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsNotEmpty()
  @IsString()
  description: string;

  @IsNotEmpty()
  @IsArray()
  @IsString({ each: true })
  featuresList: string[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  trialPeriodDays?: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  price: number;

  // Note: createdAt and updatedAt are auto-generated, so we omit them in the DTO
  // subscriptions is a relation — typically not included in create DTO
}
