import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { FavouritePropertyService } from './favourite-property.service';
import { CreateFavouritePropertyDto } from './dto/create-favourite-property.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';

@Controller('favourite-properties')
export class FavouritePropertyController {
  constructor(
    private readonly favouritePropertyService: FavouritePropertyService,
  ) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.CUSTOMER)
  async toggle(
    @Req() req: Request,
    @Body() createFavouritePropertyDto: CreateFavouritePropertyDto,
  ) {
    const user: any = req?.user;
    const result = await this.favouritePropertyService.toggle(
      createFavouritePropertyDto,
      user,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Favourite Property Toggled successfully`,
      data: result,
    });
  }

  @Get()
  @Roles(Role.ADMIN, Role.CUSTOMER)
  async findAll(@Req() req: Request) {
    const result = await this.favouritePropertyService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Favourite Properties retrieved successfully`,
      meta: result?.meta,
      data: result?.data,
    });
  }

  @Get(':id')
  @Roles(Role.CUSTOMER)
  async findOne(@Param('id') id: string) {
    const result = await this.favouritePropertyService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Favourite Properties retrieved successfully`,
      data: result,
    });
  }
}
