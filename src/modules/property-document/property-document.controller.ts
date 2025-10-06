import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  Query,
  Req,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { ResponseService } from '@/utils/response';
import { Roles } from '../roles/roles.decorator';
import { Request } from 'express';
import { Role } from '@prisma/client';
import { ParseFormDataInterceptor } from '@/helper/form_data_interceptor';
import { FileService } from '@/helper/file.service';
import { PropertyDocumentService } from './property-document.service';
import { CreatePropertyDocumentDto } from './dto/create-property-document.dto';
import { UpdatePropertyDocumentDto } from './dto/update-property-document.dto';
import { FileInterceptorInmemory } from '@/helper/file_interceptor_inmemorty';

@Controller('property-documents')
export class PropertyDocumentController {
  constructor(
    private readonly PropertyDocumentService: PropertyDocumentService,
    private readonly fileService: FileService,
  ) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  @UseInterceptors(
    FileInterceptorInmemory([{ name: 'doc', maxCount: 1 }]),
    ParseFormDataInterceptor,
  )
  async create(
    @Body() createPropertyDocumentDto: CreatePropertyDocumentDto,
    @Req() req: Request,
    @UploadedFiles() files: Record<string, Express.Multer.File[]>,
  ) {
    const user = req?.user;
    let doc: string | null = null;

    console.log(`see files`, files);
    const uploadableFiles = files?.doc;

    if (files?.doc)
      doc = await this.fileService.uploadBufferToDigitalOcean(
        uploadableFiles[0],
      );

    console.log(`see doc`, doc);

    const data = JSON.parse(JSON.stringify(createPropertyDocumentDto));

    const result = await this.PropertyDocumentService.create(user, {
      ...data,
      ...(doc ? { url: doc } : {}),
      brokerFirmId: data.brokerFirmId,
    });

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertyDocument created successfully`,
      data: result,
    });
  }

  @Get()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async findAll(@Query() query: Record<string, any>) {
    const result = await this.PropertyDocumentService.findAll(query);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `all PropertyDocuments found successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async findOne(@Param('id') id: string) {
    const result = await this.PropertyDocumentService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `single PropertyDocument found successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  @UseInterceptors(
    FileInterceptorInmemory([{ name: 'doc', maxCount: 1 }]),
    ParseFormDataInterceptor,
  )
  async update(
    @Param('id') id: string,
    @UploadedFiles() files: Record<string, Express.Multer.File[]>,
    @Req() req: Request,
    @Body() updatePropertyDocumentDto?: UpdatePropertyDocumentDto,
  ) {
    let doc: string | null = null;

    const uploadableFiles = files?.doc;

    if (files?.doc)
      doc = await this.fileService.uploadBufferToDigitalOcean(
        uploadableFiles[0],
      );

    const data = JSON.parse(JSON.stringify(updatePropertyDocumentDto));

    const result = await this.PropertyDocumentService.update(req?.user, id, {
      ...data,
      ...(doc ? { url: doc } : {}),
    });

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertyDocument updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async remove(@Param('id') id: string) {
    const result = await this.PropertyDocumentService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertyDocument deleted successfully`,
      data: result,
    });
  }
}
