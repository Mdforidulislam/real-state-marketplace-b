import { PartialType } from '@nestjs/swagger';
import { CreateBrokerGoalDto } from './create-broker-goal.dto';

export class UpdateBrokerGoalDto extends PartialType(CreateBrokerGoalDto) {}
