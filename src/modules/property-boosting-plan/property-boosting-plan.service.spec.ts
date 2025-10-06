import { Test, TestingModule } from '@nestjs/testing';
import { PropertyBoostingPlanService } from './property-boosting-plan.service';

describe('PropertyBoostingPlanService', () => {
  let service: PropertyBoostingPlanService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PropertyBoostingPlanService],
    }).compile();

    service = module.get<PropertyBoostingPlanService>(
      PropertyBoostingPlanService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
