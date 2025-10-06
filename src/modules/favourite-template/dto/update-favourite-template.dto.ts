import { PartialType } from '@nestjs/mapped-types';
import { CreateFavouriteTemplateDto } from './create-favourite-template.dto';

export class UpdateFavouriteTemplateDto extends PartialType(CreateFavouriteTemplateDto) {}
