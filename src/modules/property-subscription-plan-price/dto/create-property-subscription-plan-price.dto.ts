// dto/create-property-subscription-plan-price.dto.ts
import { IsUUID, IsNumber, Min, IsString, Validate } from 'class-validator';
import { IsStripePriceId } from '@/validators/stripe-price-id.validator';

export class CreatePropertySubscriptionPlanPriceDto {
  @IsString()
  @Validate(IsStripePriceId, {
    message:
      'stripePriceId must be a valid Stripe Price ID (e.g., price_1RyNRK2NDdVUG7DQNr7q0LWD)',
  })
  stripePriceId: string;

  @IsNumber({}, { message: 'price must be a valid number' })
  @Min(0, { message: 'price must be greater than or equal to 0' })
  price: number;

  @IsNumber({}, { message: 'range must be a valid number' })
  @Min(0, { message: 'range must be greater than or equal to 0' })
  range: number;

  @IsUUID('4', {
    message: 'propertySubscriptionPlanId must be a valid UUID (v4)',
  })
  propertySubscriptionPlanId: string;
}
