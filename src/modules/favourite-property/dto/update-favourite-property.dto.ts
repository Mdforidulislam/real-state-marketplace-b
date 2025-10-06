import { PartialType } from '@nestjs/swagger';
import { CreateFavouritePropertyDto } from './create-favourite-property.dto';

export class UpdateFavouritePropertyDto extends PartialType(
  CreateFavouritePropertyDto,
) {}
