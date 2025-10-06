import { Module } from '@nestjs/common';
import { FavouritePropertyService } from './favourite-property.service';
import { FavouritePropertyController } from './favourite-property.controller';

@Module({
  controllers: [FavouritePropertyController],
  providers: [FavouritePropertyService],
})
export class FavouritePropertyModule {}
