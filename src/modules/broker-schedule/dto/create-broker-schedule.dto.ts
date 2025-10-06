import { IsString, IsOptional, IsDateString } from 'class-validator';

export class CreateBrokerScheduleDto {
  @IsString()
  brokerId: string;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsDateString()
  startTime: string;

  @IsDateString()
  endTime: string;
}
