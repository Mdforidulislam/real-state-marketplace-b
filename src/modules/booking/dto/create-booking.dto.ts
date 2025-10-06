// src/modules/booking/dto/create-booking.dto.ts
import {
  IsUUID,
  IsString,
  IsOptional,
  IsInt,
  IsEnum,
  IsDateString,
  IsEmail,
  Min,
} from 'class-validator';
import { MeetType } from '@prisma/client';

export class CreateBookingDto {
  @IsOptional()
  @IsUUID()
  propertyId?: string;

  @IsInt()
  @Min(30) // at least 30 minutes
  duration: number;

  @IsEnum(MeetType)
  meetingType: MeetType;

  @IsString()
  name: string;

  @IsString()
  contactNo: string;

  @IsEmail()
  email: string;

  @IsString()
  location: string;

  @IsDateString()
  startTime: string;

  @IsDateString()
  endTime: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsUUID()
  customerId?: string;
}
