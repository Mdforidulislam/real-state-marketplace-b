import { Test, TestingModule } from '@nestjs/testing';
import { FavouritePropertyController } from './favourite-property.controller';
import { FavouritePropertyService } from './favourite-property.service';

describe('FavouritePropertyController', () => {
  let controller: FavouritePropertyController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FavouritePropertyController],
      providers: [FavouritePropertyService],
    }).compile();

    controller = module.get<FavouritePropertyController>(
      FavouritePropertyController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
