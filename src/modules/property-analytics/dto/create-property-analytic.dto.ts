import { IsInt, IsUUID } from 'class-validator';

export class CreatePropertyAnalyticDto {
  @IsInt()
  views: number;

  @IsInt()
  interested: number;

  @IsInt()
  daysInMarket: number;

  @IsUUID()
  propertyId: string;
}
