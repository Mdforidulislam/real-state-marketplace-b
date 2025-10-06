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
import { TemplateService } from './template.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { Role } from '@prisma/client';
import { Public } from '../auth/auth.decorator';
// import { CustomFileFieldsInterceptor } from '@/helper/file_interceptor';
import { ParseFormDataInterceptor } from '@/helper/form_data_interceptor';
import { FileService } from '@/helper/file.service';
import { FileInterceptorInmemory } from '@/helper/file_interceptor_inmemorty';

@Controller('templates')
export class TemplateController {
  constructor(
    private readonly TemplateService: TemplateService,
    private readonly fileService: FileService,
  ) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  @UseInterceptors(
    FileInterceptorInmemory([{ name: 'doc', maxCount: 1 }]),
    ParseFormDataInterceptor,
  )
  async create(
    @Req() req: Request,
    @Body() createTemplateDto: CreateTemplateDto,
    @UploadedFiles() files: Record<string, Express.Multer.File[]>,
  ) {
    let img: string | null = null;

    const uploadableFiles = files?.doc;

    if (files?.doc)
      img = await this.fileService.uploadBufferToDigitalOcean(
        uploadableFiles[0],
      );

    const data = JSON.parse(JSON.stringify(createTemplateDto));

    const user: any = req?.user;

    console.log(`szeee img`, img);

    const result = await this.TemplateService.create(user, {
      ...data,
      ...(img ? { url: img } : {}),
    });

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Template created successfully`,
      data: result,
    });
  }

  @Public()
  @Get()
  // @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async findAll(@Query() query: Record<string, any>) {
    const result = await this.TemplateService.findAll(query);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `all Templates found successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async findOne(@Param('id') id: string) {
    const result = await this.TemplateService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `single Template found successfully`,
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
    @Req() req: Request,
    @UploadedFiles() files: Record<string, Express.Multer.File[]>,
    @Body() updateTemplateDto?: UpdateTemplateDto,
  ) {
    let img: string | null = null;

    const uploadableFiles = files?.doc;

    if (files?.doc)
      img = await this.fileService.uploadBufferToDigitalOcean(
        uploadableFiles[0],
      );

    const data = JSON.parse(JSON.stringify(updateTemplateDto));

    const user: any = req?.user;

    const result = await this.TemplateService.update(id, user, {
      ...data,
      ...(img ? { url: img } : {}),
    });

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Template updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async remove(@Param('id') id: string) {
    const result = await this.TemplateService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Template deleted successfully`,
      data: result,
    });
  }
}
