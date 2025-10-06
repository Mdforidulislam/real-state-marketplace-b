import { Test, TestingModule } from '@nestjs/testing';
import { PropertySubscriptionController } from './property-subscription.controller';
import { PropertySubscriptionService } from './property-subscription.service';

describe('PropertySubscriptionController', () => {
  let controller: PropertySubscriptionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PropertySubscriptionController],
      providers: [PropertySubscriptionService],
    }).compile();

    controller = module.get<PropertySubscriptionController>(
      PropertySubscriptionController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
