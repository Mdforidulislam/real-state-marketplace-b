import { Module } from '@nestjs/common';
import { PropertyService } from './property.service';
import { PropertyController } from './property.controller';

import { FileService } from '@/helper/file.service';
import { PrismaHelperService } from '@/utils/is_existance';
import { LocationService } from '../location/location.service';
import { FileService as PrismaFileService } from '../file/file.service';

@Module({
  controllers: [PropertyController],
  providers: [
    PropertyService,
    PrismaFileService,
    PrismaHelperService,
    LocationService,
    FileService,
  ],
})
export class PropertyModule {}
