import { TaskStatus } from '@prisma/client';
import {
  IsString,
  IsNotEmpty,
  IsUUID,
  IsDateString,
  IsEnum,
  IsOptional,
} from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsDateString()
  date: string; // ISO 8601 format: "2025-07-04T10:30:00Z"

  @IsOptional()
  @IsUUID()
  assignedTo: string;

  @IsEnum(TaskStatus)
  status: TaskStatus = TaskStatus.ASSIGNED;
}
