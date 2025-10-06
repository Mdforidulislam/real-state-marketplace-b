import { Test, TestingModule } from '@nestjs/testing';
import { BuyerBidController } from './buyer-bid.controller';
import { BuyerBidService } from './buyer-bid.service';

describe('BuyerBidController', () => {
  let controller: BuyerBidController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BuyerBidController],
      providers: [BuyerBidService],
    }).compile();

    controller = module.get<BuyerBidController>(BuyerBidController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
