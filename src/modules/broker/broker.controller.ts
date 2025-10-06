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
  Req,
} from '@nestjs/common';
import { Roles } from '../roles/roles.decorator';
import { ResponseService } from '@/utils/response';
// import { CustomFileFieldsInterceptor } from '@/helper/file_interceptor';
import { ParseFormDataInterceptor } from '@/helper/form_data_interceptor';
import { FileService } from '@/helper/file.service';
import { Role } from '@prisma/client';
import { BrokerService } from './broker.service';
import { UpdateBrokerDto } from './dto/update-broker.dto';
import { Public } from '../auth/auth.decorator';
import { Request } from 'express';
import { FileInterceptorInmemory } from '@/helper/file_interceptor_inmemorty';

@Controller('brokers')
export class BrokerController {
  constructor(
    private readonly BrokerService: BrokerService,
    private readonly fileService: FileService,
  ) {}

  @Public()
  @Get('by-firm/:Id')
  // @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async findByFirm(
    @Query() query: Record<string, any>,
    @Param('Id') Id: string,
  ) {
    const result = await this.BrokerService.findByFirm(query, Id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'Brokers Found successfully',
      data: result,
    });
  }

  @Public()
  @Get()
  // @Roles(Role.ADMIN, Role.BROKER_FIRM, Role.SUPER_ADMIN, Role.BROKER, Role.CUSTOMER)
  async findAll(@Query() query: Record<string, any>) {
    const result = await this.BrokerService.findAll(query);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'Brokers Found successfully',
      meta: result?.meta,
      data: result?.data,
    });
  }

  @Get('/sellers')
  @Roles(Role.ADMIN, Role.BROKER, Role.SUPER_ADMIN)
  async getSellerInfo(@Req() req: Request) {
    const result = await this.BrokerService.getSellers(req);

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'seller retrieved successfully',
      data: result,
    });
  }

  @Public()
  @Get(':id')
  // @Roles(
  //   Role.ADMIN,
  //   Role.SUPER_ADMIN,
  //   Role.BROKER_FIRM,
  //   Role.BROKER,
  //   Role.CUSTOMER,
  // )
  async findOne(@Param('id') id: string) {
    const result = await this.BrokerService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'Broker Found successfully',
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  @UseInterceptors(
    FileInterceptorInmemory([{ name: 'avatar', maxCount: 1 }]),
    ParseFormDataInterceptor,
  )
  async update(
    @Param('id') id: string,
    @Body() updateBrokerDto: UpdateBrokerDto,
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

    const result = await this.BrokerService.update(id, updateBrokerDto, avatar);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'Broker Updated successfully',
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM)
  async remove(@Param('id') id: string) {
    const result = await this.BrokerService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'Broker Deleted successfully',
      data: result,
    });
  }

  @Get('customers')
  @Roles(Role.ADMIN, Role.BROKER, Role.SUPER_ADMIN)
  async findAllActiveCustomer(@Req() req: Request) {
    const result = await this.BrokerService.findAllActiveCustomer(req);

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'customers retrieved successfully for a broker',
      data: result,
    });
  }
}
