import { IsUUID, IsNotEmpty } from 'class-validator';

export class CreateFavouritePropertyDto {
  @IsUUID()
  @IsNotEmpty()
  propertyId: string;
}
