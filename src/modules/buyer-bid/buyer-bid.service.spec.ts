import { Test, TestingModule } from '@nestjs/testing';
import { BuyerBidService } from './buyer-bid.service';

describe('BuyerBidService', () => {
  let service: BuyerBidService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BuyerBidService],
    }).compile();

    service = module.get<BuyerBidService>(BuyerBidService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
