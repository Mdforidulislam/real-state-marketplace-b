import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsInt,
  IsUUID,
  IsArray,
  IsEnum,
  ValidateIf,
  ValidateNested,
  IsDefined,
} from 'class-validator';
import { Type } from 'class-transformer';
import { HousingType, PropertyStatus, File } from '@prisma/client';
import { CreateLocationDto } from '@/modules/location/dto/create-location.dto';
// import { CreateFileDto } from '@/modules/file/dto/create-file.dto';

// export class CreateFileDto {
//   @IsUUID()
//   @IsNotEmpty()
//   propertyId: string;

//   @IsOptional()
//   @IsUrl()
//   url: string;

//   @IsEnum(FileType)
//   @IsNotEmpty()
//   type: FileType;
// }
export class CreatePropertyDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  lat: string;

  @IsString()
  @IsNotEmpty()
  long: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsNumber()
  @Type(() => Number)
  price: number;

  @IsNumber()
  @Type(() => Number)
  livingArea: number;

  @IsInt()
  @Type(() => Number)
  constructionYear: number;

  @IsEnum(HousingType)
  @IsNotEmpty()
  type: HousingType;

  @IsInt()
  @IsNotEmpty()
  @Type(() => Number)
  numberOfRoom: number;

  @IsArray()
  @IsNotEmpty()
  @IsString({ each: true })
  facilities: string[] = [];

  @IsOptional()
  @IsUUID()
  locationId?: string;

  @IsOptional()
  @IsUUID()
  brokerId?: string;

  @IsOptional()
  @IsUUID()
  brokerFirmId?: string;

  @IsEnum(PropertyStatus)
  status: PropertyStatus = PropertyStatus.UPCOMING;

  @IsUUID()
  provinceId: string;

  @IsUUID()
  municipalityId: string;

  @IsOptional()
  street?: string;

  @IsOptional()
  zipCode?: string;

  // ✅ areaId is required only if location is not provided
  @ValidateIf((o) => !o.location)
  @IsUUID()
  @IsNotEmpty()
  areaId?: string;

  // ✅ location is required only if areaId is not provided
  @ValidateIf((o) => !o.areaId)
  @IsDefined()
  @ValidateNested()
  @Type(() => CreateLocationDto)
  location?: CreateLocationDto;

  @IsOptional()
  @IsArray()
  removedImages?: File[];
}
