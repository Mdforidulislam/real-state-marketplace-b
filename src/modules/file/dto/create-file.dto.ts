import { IsString, IsEnum, IsOptional, IsUrl } from 'class-validator';
import { FileType } from '@prisma/client';

export class CreateFileDto {
  @IsOptional()
  @IsString()
  propertyId: string;

  @IsUrl()
  url: string;

  @IsEnum(FileType)
  type: FileType;

  @IsOptional()
  @IsString()
  chatId?: string;
}
