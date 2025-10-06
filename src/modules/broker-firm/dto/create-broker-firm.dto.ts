import { Lang, Role, status } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class BrokerFirmDto {
  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  registrationId?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsUrl()
  website?: string;

  @IsOptional()
  @IsString()
  address?: string;
}

export class CreateBrokerFirmDto {
  @IsOptional()
  @IsString()
  username?: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  // @IsPhoneNumber()
  @IsNotEmpty()
  contactNo: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @IsEnum(Lang)
  @IsOptional()
  lang?: Lang = Lang.ENG;

  @IsEnum(Role)
  @IsOptional()
  role?: Role = Role.BROKER_FIRM;

  @IsOptional()
  @IsString()
  avatar?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(status)
  @IsOptional()
  status?: status = status.ACTIVE;

  @IsOptional()
  @ValidateNested()
  @Type(() => BrokerFirmDto)
  brokerFirm?: BrokerFirmDto;
}
