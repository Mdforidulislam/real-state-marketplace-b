import { Test, TestingModule } from '@nestjs/testing';
import { PropertySubscriptionPlanService } from './property-subscription-plan.service';

describe('PropertySubscriptionPlanService', () => {
  let service: PropertySubscriptionPlanService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PropertySubscriptionPlanService],
    }).compile();

    service = module.get<PropertySubscriptionPlanService>(
      PropertySubscriptionPlanService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
