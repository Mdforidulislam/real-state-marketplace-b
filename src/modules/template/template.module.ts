import { Module } from '@nestjs/common';
import { TemplateService } from './template.service';
import { TemplateController } from './template.controller';
import { FileService } from '@/helper/file.service';

@Module({
  controllers: [TemplateController],
  providers: [TemplateService, FileService],
})
export class TemplateModule {}
