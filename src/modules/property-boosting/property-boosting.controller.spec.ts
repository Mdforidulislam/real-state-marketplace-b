import { Test, TestingModule } from '@nestjs/testing';
import { PropertyBoostingController } from './property-boosting.controller';
import { PropertyBoostingService } from './property-boosting.service';

describe('PropertyBoostingController', () => {
  let controller: PropertyBoostingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PropertyBoostingController],
      providers: [PropertyBoostingService],
    }).compile();

    controller = module.get<PropertyBoostingController>(
      PropertyBoostingController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
