import { Module } from '@nestjs/common';
import { BrokerScheduleService } from './broker-schedule.service';
import { BrokerScheduleController } from './broker-schedule.controller';

@Module({
  controllers: [BrokerScheduleController],
  providers: [BrokerScheduleService],
})
export class BrokerScheduleModule {}
