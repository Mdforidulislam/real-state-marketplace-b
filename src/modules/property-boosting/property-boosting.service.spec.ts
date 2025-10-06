import { Test, TestingModule } from '@nestjs/testing';
import { PropertyBoostingService } from './property-boosting.service';

describe('PropertyBoostingService', () => {
  let service: PropertyBoostingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PropertyBoostingService],
    }).compile();

    service = module.get<PropertyBoostingService>(PropertyBoostingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
