import { Test, TestingModule } from '@nestjs/testing';
import { PropertySubscriptionPlanPriceService } from './property-subscription-plan-price.service';

describe('PropertySubscriptionPlanPriceService', () => {
  let service: PropertySubscriptionPlanPriceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PropertySubscriptionPlanPriceService],
    }).compile();

    service = module.get<PropertySubscriptionPlanPriceService>(
      PropertySubscriptionPlanPriceService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
