import { Test, TestingModule } from '@nestjs/testing';
import { BrokerFirmSubscriptionController } from './broker-firm-subscription.controller';
import { BrokerFirmSubscriptionService } from './broker-firm-subscription.service';

describe('BrokerFirmSubscriptionController', () => {
  let controller: BrokerFirmSubscriptionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BrokerFirmSubscriptionController],
      providers: [BrokerFirmSubscriptionService],
    }).compile();

    controller = module.get<BrokerFirmSubscriptionController>(
      BrokerFirmSubscriptionController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
