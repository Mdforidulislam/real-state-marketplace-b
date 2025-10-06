import { Lang, Location, Role, status } from '@prisma/client';
import { Type } from 'class-transformer';

import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class BrokerDto {
  @IsOptional()
  @IsString()
  fullName?: string;

  @IsOptional()
  @IsUrl()
  website?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  salary?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  comission?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  bonus?: number;

  // @IsString()
  // @IsNotEmpty()
  @IsOptional()
  brokerFirmId: string;

  @IsNotEmpty()
  workingArea: Partial<Location>;

  @IsOptional()
  @Type(() => Date)
  createdAt?: Date;

  @IsOptional()
  @Type(() => Date)
  updatedAt?: Date;
}

export class CreateBrokerDto {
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
  role?: Role = Role.BROKER;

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
  @Type(() => BrokerDto)
  broker?: BrokerDto;
}
