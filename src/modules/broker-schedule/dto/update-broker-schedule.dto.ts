import { PartialType } from '@nestjs/swagger';
import { CreateBrokerScheduleDto } from './create-broker-schedule.dto';

export class UpdateBrokerScheduleDto extends PartialType(
  CreateBrokerScheduleDto,
) {}
