import { Module } from '@nestjs/common';
import { FileService } from '@/helper/file.service';
import { BrokerFirmController } from './broker-firm.controller';
import { BrokerFirmService } from './broker-firm.service';

@Module({
  controllers: [BrokerFirmController],
  providers: [BrokerFirmService,  FileService],
})
export class BrokerFirmModule {}
