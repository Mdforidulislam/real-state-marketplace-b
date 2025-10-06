import { Module } from '@nestjs/common';
import { BrokerBidService } from './broker-bid.service';
import { BrokerBidController } from './broker-bid.controller';

import { PrismaHelperService } from '@/utils/is_existance';

@Module({
  controllers: [BrokerBidController],
  providers: [BrokerBidService,  PrismaHelperService],
})
export class BrokerBidModule {}
