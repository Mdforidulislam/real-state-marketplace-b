import { IsOptional, IsString, IsUUID, IsNotEmpty } from 'class-validator';

export class CreatePropertyDocumentDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsUUID()
  @IsNotEmpty()
  propertyId: string;
}
