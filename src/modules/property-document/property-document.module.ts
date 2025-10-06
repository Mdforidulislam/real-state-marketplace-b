import { Module } from '@nestjs/common';
import { PropertyDocumentService } from './property-document.service';
import { PropertyDocumentController } from './property-document.controller';

import { PrismaHelperService } from '@/utils/is_existance';
import { FileService } from '@/helper/file.service';

@Module({
  controllers: [PropertyDocumentController],
  providers: [
    PropertyDocumentService,

    PrismaHelperService,
    FileService,
  ],
})
export class PropertyDocumentModule {}
