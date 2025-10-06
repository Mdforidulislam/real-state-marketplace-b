import { Test, TestingModule } from '@nestjs/testing';
import { BrokerGoalController } from './broker-goal.controller';
import { BrokerGoalService } from './broker-goal.service';

describe('BrokerGoalController', () => {
  let controller: BrokerGoalController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BrokerGoalController],
      providers: [BrokerGoalService],
    }).compile();

    controller = module.get<BrokerGoalController>(BrokerGoalController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
