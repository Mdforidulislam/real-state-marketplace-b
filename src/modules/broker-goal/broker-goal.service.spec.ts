import { Test, TestingModule } from '@nestjs/testing';
import { BrokerGoalService } from './broker-goal.service';

describe('BrokerGoalService', () => {
  let service: BrokerGoalService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BrokerGoalService],
    }).compile();

    service = module.get<BrokerGoalService>(BrokerGoalService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
