import { Test, TestingModule } from '@nestjs/testing';
import { FavouritePropertyService } from './favourite-property.service';

describe('FavouritePropertyService', () => {
  let service: FavouritePropertyService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FavouritePropertyService],
    }).compile();

    service = module.get<FavouritePropertyService>(FavouritePropertyService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
