import { Module } from '@nestjs/common';
import { BankinfoService } from './bankinfo.service';
import { BankinfoController } from './bankinfo.controller';

@Module({
  controllers: [BankinfoController],
  providers: [BankinfoService],
})
export class BankinfoModule {}
