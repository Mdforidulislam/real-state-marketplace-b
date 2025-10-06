import { Module } from '@nestjs/common';
import { FavouriteTemplateService } from './favourite-template.service';
import { FavouriteTemplateController } from './favourite-template.controller';

import { PrismaHelperService } from '@/utils/is_existance';

@Module({
  controllers: [FavouriteTemplateController],
  providers: [FavouriteTemplateService,  PrismaHelperService],
})
export class FavouriteTemplateModule {}
