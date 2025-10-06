import { Test, TestingModule } from '@nestjs/testing';
import { PropertySubscriptionPlanPriceController } from './property-subscription-plan-price.controller';
import { PropertySubscriptionPlanPriceService } from './property-subscription-plan-price.service';

describe('PropertySubscriptionPlanPriceController', () => {
  let controller: PropertySubscriptionPlanPriceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PropertySubscriptionPlanPriceController],
      providers: [PropertySubscriptionPlanPriceService],
    }).compile();

    controller = module.get<PropertySubscriptionPlanPriceController>(
      PropertySubscriptionPlanPriceController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
