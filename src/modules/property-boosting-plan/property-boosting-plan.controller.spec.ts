import { Test, TestingModule } from '@nestjs/testing';
import { PropertyBoostingPlanController } from './property-boosting-plan.controller';
import { PropertyBoostingPlanService } from './property-boosting-plan.service';

describe('PropertyBoostingPlanController', () => {
  let controller: PropertyBoostingPlanController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PropertyBoostingPlanController],
      providers: [PropertyBoostingPlanService],
    }).compile();

    controller = module.get<PropertyBoostingPlanController>(
      PropertyBoostingPlanController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
