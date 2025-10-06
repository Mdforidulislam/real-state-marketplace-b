import { Test, TestingModule } from '@nestjs/testing';
import { BrokerFirmSubscriptionPlanService } from './broker-firm-subscription-plan.service';

describe('BrokerFirmSubscriptionPlanService', () => {
  let service: BrokerFirmSubscriptionPlanService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BrokerFirmSubscriptionPlanService],
    }).compile();

    service = module.get<BrokerFirmSubscriptionPlanService>(
      BrokerFirmSubscriptionPlanService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
