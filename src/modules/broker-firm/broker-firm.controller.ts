import {
  Controller,
  Get,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { Roles } from '../roles/roles.decorator';
import { ResponseService } from '@/utils/response';
// import { CustomFileFieldsInterceptor } from '@/helper/file_interceptor';
import { ParseFormDataInterceptor } from '@/helper/form_data_interceptor';
import { FileService } from '@/helper/file.service';
import { Role } from '@prisma/client';
import { BrokerFirmService } from './broker-firm.service';
import { UpdateBrokerFirmDto } from './dto/update-broker-firm.dto';
import { Public } from '../auth/auth.decorator';
import { FileInterceptorInmemory } from '@/helper/file_interceptor_inmemorty';

@Controller('broker-firms')
export class BrokerFirmController {
  constructor(
    private readonly BrokerFirmService: BrokerFirmService,
    private readonly fileService: FileService,
  ) {}

  @Public()
  @Get()
  // @Roles(Role.ADMIN, Role.BROKER_FIRM, Role.SUPER_ADMIN)
  async findAll(@Query() query: Record<string, any>) {
    const result = await this.BrokerFirmService.findAll(query);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'BrokerFirms Found successfully',
      meta: result?.meta,
      data: result?.data,
    });
  }

  @Public()
  @Get(':id')
  // @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM)
  async findOne(@Param('id') id: string) {
    const result = await this.BrokerFirmService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'BrokerFirm Found successfully',
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM)
  @UseInterceptors(
    FileInterceptorInmemory([{ name: 'avatar', maxCount: 1 }]),
    ParseFormDataInterceptor,
  )
  async update(
    @Param('id') id: string,
    @Body() updateBrokerFirmDto: UpdateBrokerFirmDto,
    @UploadedFiles() files: Record<string, Express.Multer.File[]>,
  ) {
    let avatar: string | undefined;

    const uploadableFiles = files?.avatar;

    if (Array.isArray(uploadableFiles) && uploadableFiles.length > 0) {
      const uploaded = await this.fileService.uploadMultipleToDigitalOcean(
        uploadableFiles,
        'memory',
      );
      avatar = uploaded[0];
    }

    const result = await this.BrokerFirmService.update(
      id,
      updateBrokerFirmDto,
      avatar,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'BrokerFirm Updated successfully',
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM)
  async remove(@Param('id') id: string) {
    const result = await this.BrokerFirmService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'BrokerFirm Deleted successfully',
      data: result,
    });
  }
}
