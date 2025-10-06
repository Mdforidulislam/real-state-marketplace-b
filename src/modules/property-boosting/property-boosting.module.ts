import { Module } from '@nestjs/common';
import { PropertyBoostingService } from './property-boosting.service';
import { PropertyBoostingController } from './property-boosting.controller';

@Module({
  controllers: [PropertyBoostingController],
  providers: [PropertyBoostingService],
})
export class PropertyBoostingModule {}
