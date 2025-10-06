import { IsString, IsOptional, IsEnum } from 'class-validator';
import { LocationType } from '@prisma/client';

export class CreateLocationDto {
  @IsString()
  name: string;

  @IsEnum(LocationType)
  type: LocationType;

  @IsString()
  @IsOptional()
  searchableText?: string;

  @IsOptional()
  popularity?: number;

  @IsOptional()
  parentName?: string;

  @IsOptional()
  parentId?: string;
}
