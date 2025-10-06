import { Test, TestingModule } from '@nestjs/testing';
import { PropertySubscriptionPlanController } from './property-subscription-plan.controller';
import { PropertySubscriptionPlanService } from './property-subscription-plan.service';

describe('PropertySubscriptionPlanController', () => {
  let controller: PropertySubscriptionPlanController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PropertySubscriptionPlanController],
      providers: [PropertySubscriptionPlanService],
    }).compile();

    controller = module.get<PropertySubscriptionPlanController>(
      PropertySubscriptionPlanController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
