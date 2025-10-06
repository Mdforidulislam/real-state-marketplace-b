import { IsStripePriceId } from '@/validators/stripe-price-id.validator';
import {
  IsString,
  IsInt,
  IsPositive,
  MinLength,
  Validate,
  IsNotEmpty,
  IsNumber,
  Min,
} from 'class-validator';

export class CreatePropertyBoostingPlanDto {
  @IsString()
  @MinLength(1, { message: 'Name is required' })
  name: string;

  @IsString()
  @MinLength(1, { message: 'Description is required' })
  description: string;

  @IsInt()
  @IsPositive({ message: 'DurationDays must be a positive integer' })
  durationInDays: number;

  @IsString()
  @Validate(IsStripePriceId, {
    message:
      'stripePriceId must be a valid Stripe Price ID (e.g., price_1RyNRK2NDdVUG7DQNr7q0LWD)',
  })
  stripePriceId: string;

  @IsNotEmpty({ message: 'Price is required' })
  @IsNumber(
    { maxDecimalPlaces: 3 },
    { message: 'Price must be a number with up to 3 decimal places' },
  )
  @Min(0, { message: 'Price must be at least 0' })
  price: number;
}
