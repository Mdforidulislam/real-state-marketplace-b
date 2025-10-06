import { Test, TestingModule } from '@nestjs/testing';
import { PropertySubscriptionService } from './property-subscription.service';

describe('CustomerSubscriptionService', () => {
  let service: PropertySubscriptionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PropertySubscriptionService],
    }).compile();

    service = module.get<PropertySubscriptionService>(
      PropertySubscriptionService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
