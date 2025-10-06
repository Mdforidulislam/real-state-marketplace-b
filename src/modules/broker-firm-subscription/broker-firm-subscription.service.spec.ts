import { Test, TestingModule } from '@nestjs/testing';
import { BrokerFirmSubscriptionService } from './broker-firm-subscription.service';

describe('BrokerFirmSubscriptionService', () => {
  let service: BrokerFirmSubscriptionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BrokerFirmSubscriptionService],
    }).compile();

    service = module.get<BrokerFirmSubscriptionService>(
      BrokerFirmSubscriptionService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
