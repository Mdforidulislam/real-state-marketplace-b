import { Module } from '@nestjs/common';
import { BrokerGoalService } from './broker-goal.service';
import { BrokerGoalController } from './broker-goal.controller';
import { PrismaHelperService } from '@/utils/is_existance';

@Module({
  controllers: [BrokerGoalController],
  providers: [BrokerGoalService, PrismaHelperService],
})
export class BrokerGoalModule {}
