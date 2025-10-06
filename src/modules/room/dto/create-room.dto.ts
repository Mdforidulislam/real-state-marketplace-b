import { IsString, IsArray, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

/** One participant */
export class ParticipantDto {
  @IsString()
  userId: string;
}

export class CreateRoomDto {
  @IsString()
  readonly name: string;

  @IsOptional()
  @IsString()
  readonly description?: string; // optional, defaults handled in service

  @ValidateNested({ each: true }) // validate every array element
  @Type(() => ParticipantDto) // convert plain objects → ParticipantDto
  readonly participant: ParticipantDto;
}

const createRoomData: CreateRoomDto = {
  name: 'Daily Standup',
  description: 'Morning team sync',
  participant: { userId: '686074bfb088290ca4f288e5' },
};
