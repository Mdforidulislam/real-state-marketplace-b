import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsEnum,
  IsNumber,
} from 'class-validator';
import { PlanName, SubscriptionPlanStatus } from '@prisma/client';

// --- Main Create DTO ---
export class CreatePropertySubscriptionPlanDto {
  @IsOptional()
  @IsEnum(SubscriptionPlanStatus, {
    message: 'status must be a valid SubscriptionPlanStatus value',
  })
  status?: SubscriptionPlanStatus;

  @IsNotEmpty({ message: 'planName is required' })
  @IsEnum(PlanName, { message: 'planName must be a valid PlanName value' })
  planName: PlanName;

  @IsNotEmpty({ message: 'name is required' })
  @IsString({ message: 'name must be a string' })
  name: string;

  @IsOptional()
  @IsString({ message: 'slug must be a string' })
  slug?: string;

  @IsNotEmpty({ message: 'description is required' })
  @IsString({ message: 'description must be a string' })
  description: string;

  @IsNotEmpty({ message: 'featuresList is required and cannot be empty' })
  @IsArray({ message: 'featuresList must be an array of strings' })
  @IsString({
    each: true,
    message: 'each feature in featuresList must be a string',
  })
  featuresList: string[];

  @IsNumber({}, { message: 'durationInDays must be a valid number' })
  durationInDays: number;
}
