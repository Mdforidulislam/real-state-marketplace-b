import { IsArray, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateBlogDto {
  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsOptional()
  @IsUrl()
  url: string;

  @IsArray()
  @IsString({ each: true })
  tags: string[];
}
