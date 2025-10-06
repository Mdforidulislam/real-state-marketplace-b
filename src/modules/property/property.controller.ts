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
import { Public } from '../auth/auth.decorator';
// import { CustomFileFieldsInterceptor } from '@/helper/file_interceptor';
import { ParseFormDataInterceptor } from '@/helper/form_data_interceptor';
import { FileService } from '@/helper/file.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { PropertyService } from './property.service';
import { FileInterceptorInmemory } from '@/helper/file_interceptor_inmemorty';

@Controller('properties')
export class PropertyController {
  constructor(
    private readonly PropertyService: PropertyService,
    private readonly fileService: FileService,
  ) {}

  @Post()
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
    Role.BROKER_FIRM,
    Role.BROKER,
    Role.CUSTOMER,
  )
  @UseInterceptors(
    FileInterceptorInmemory([{ name: 'files', maxCount: 10 }]),
    ParseFormDataInterceptor,
  )
  async create(
    @Body() createPropertyDto: CreatePropertyDto,
    @UploadedFiles() files: Record<string, Express.Multer.File[]>,
    @Req() req: Request,
  ) {
    let uploadedFiles: string[] | null = null;

    const uploadableFiles = files?.files;
    const user: any = req?.user;

    if (uploadableFiles)
      uploadedFiles = await this.fileService.uploadMultipleToDigitalOcean(
        uploadableFiles,
        'memory',
      );

    const data = JSON.parse(JSON.stringify(createPropertyDto));
    const result = await this.PropertyService.create(
      user,
      {
        ...data,
      },
      uploadedFiles ?? [],
    );

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Property created successfully`,
      data: result,
    });
  }

  @Public()
  @Get()
  // @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER, Role.CUSTOMER)
  async findAll(@Query() query: Record<string, any>) {
    const result = await this.PropertyService.findAll(query);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `all Propertys found successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id') id: string) {
    const result = await this.PropertyService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `single Property found successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
    Role.BROKER_FIRM,
    Role.BROKER,
    Role.CUSTOMER,
  )
  @UseInterceptors(
    FileInterceptorInmemory([{ name: 'files', maxCount: 5 }]),
    ParseFormDataInterceptor,
  )
  async update(
    @Param('id') id: string,
    @Body() updatePropertyDto: UpdatePropertyDto,
    @UploadedFiles() files: Record<string, Express.Multer.File[]>,
    @Req() req: Request,
  ) {
    let uploadedFiles: string[] | null = null;

    const uploadableFiles = files?.files;
    const user: any = req?.user;

    if (uploadableFiles)
      uploadedFiles = await this.fileService.uploadMultipleToDigitalOcean(
        uploadableFiles,
        'memory',
      );

    const data = JSON.parse(JSON.stringify(updatePropertyDto));

    const result = await this.PropertyService.update(
      id,
      user,
      {
        ...data,
      },
      uploadedFiles ?? [],
    );

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Property updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
    Role.BROKER_FIRM,
    Role.BROKER,
    Role.CUSTOMER,
  )
  async remove(@Req() req: Request, @Param('id') id: string) {
    const user = req?.user;
    const result = await this.PropertyService.remove(user, id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Property deleted successfully`,
      data: result,
    });
  }

  @Delete('file/upload/:id') // this id is property id
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.CUSTOMER)
  @UseInterceptors(
    FileInterceptorInmemory([{ name: 'files', maxCount: 10 }]),
    ParseFormDataInterceptor,
  )
  async addFile(
    @Param('id') id: string, // property id
    @Req() req: Request,
    @UploadedFiles() files: Record<string, Express.Multer.File[]>,
  ) {
    let uploadedFiles: string[] | null = null;

    const uploadableFiles = files?.files;
    const user: any = req?.user;

    if (uploadableFiles)
      uploadedFiles = await this.fileService.uploadMultipleToDigitalOcean(
        uploadableFiles,
        'memory',
      );

    const result = await this.PropertyService.addFile(
      id,
      user,
      uploadedFiles ?? [],
    );

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Files uploaded successfully`,
      data: result,
    });
  }

  @Delete('file/delete/:id') // property id
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.CUSTOMER)
  async removeFile(
    @Param() id: string,
    @Req() req: Request,
    @Body() files: string[],
  ) {
    const user = req?.user;
    const result = await this.PropertyService.removeFiles(id, user, files);

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Files deleted successfully`,
      data: result,
    });
  }
}
