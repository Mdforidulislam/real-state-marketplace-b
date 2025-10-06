import { Module } from '@nestjs/common';
import { BrokerService } from './broker.service';
import { BrokerController } from './broker.controller';

import { PrismaHelperService } from '@/utils/is_existance';
import { FileService } from '@/helper/file.service';

@Module({
  controllers: [BrokerController],
  providers: [BrokerService, PrismaHelperService, FileService],
})
export class BrokerModule {}
