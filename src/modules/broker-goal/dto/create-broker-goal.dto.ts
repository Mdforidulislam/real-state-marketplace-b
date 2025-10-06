import {
  IsString,
  IsOptional,
  IsNumber,
  IsDateString,
  IsEnum,
} from 'class-validator';
import { GoalPriority, BrokerGoalStatus } from '@prisma/client';

export class CreateBrokerGoalDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  targetValue: number;

  @IsNumber()
  unit: number;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsEnum(GoalPriority)
  priority: GoalPriority;

  @IsOptional()
  @IsString()
  reward?: string;

  // @IsString()
  // brokerId: string;

  @IsString()
  brokerFirmId: string;

  @IsEnum(BrokerGoalStatus)
  status: BrokerGoalStatus;
}
