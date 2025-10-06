import { Module } from '@nestjs/common';
import { PropertyBoostingPlanService } from './property-boosting-plan.service';
import { PropertyBoostingPlanController } from './property-boosting-plan.controller';

@Module({
  controllers: [PropertyBoostingPlanController],
  providers: [PropertyBoostingPlanService],
})
export class PropertyBoostingPlanModule {}
