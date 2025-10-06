import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  UseInterceptors,
  Req,
} from '@nestjs/common';
import { ResponseService } from '@/utils/response';
import { Roles } from '../roles/roles.decorator';
// import { CustomFileFieldsInterceptor } from '@/helper/file_interceptor';
import { ParseFormDataInterceptor } from '@/helper/form_data_interceptor';
import { FileService } from '@/helper/file.service';
import { RoomService } from './room.service';
import { Request } from 'express';
import { Role } from '@prisma/client';
import { FileInterceptorInmemory } from '@/helper/file_interceptor_inmemorty';

@Controller('rooms')
export class RoomController {
  constructor(
    private readonly RoomService: RoomService,
    private readonly fileService: FileService,
  ) {}

  @Post()
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
    Role.CUSTOMER,
    Role.BROKER,
    Role.BROKER_FIRM,
  )
  async create(
    @Req() req: Request,
    @Body() { receiverId }: { receiverId: string },
  ) {
    const user: any = req?.user;
    const result = await this.RoomService.createOrGetPrivateRoom(
      user,
      receiverId,
    );

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Room created successfully`,
      data: result,
    });
  }

  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.CUSTOMER)
  @Get()
  async findAll(@Req() req: Request) {
    const result = await this.RoomService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `all Rooms found successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
    Role.CUSTOMER,
    Role.BROKER,
    Role.BROKER_FIRM,
  )
  async findOne(@Param('id') id: string) {
    const result = await this.RoomService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `single Room found successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.CUSTOMER)
  @UseInterceptors(
    FileInterceptorInmemory([{ name: 'img', maxCount: 1 }]),
    ParseFormDataInterceptor,
  )
  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.CUSTOMER)
  async remove(@Param('id') id: string) {
    const result = await this.RoomService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Room deleted successfully`,
      data: result,
    });
  }
}
