import { IsUUID, IsNotEmpty } from 'class-validator';

export class CreateFavouriteTemplateDto {
  @IsUUID()
  @IsNotEmpty()
  templateId: string;
}
