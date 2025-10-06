import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpStatus,
  Query,
  Req,
} from '@nestjs/common';
import { ResponseService } from '@/utils/response';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { FavouriteTemplateService } from './favourite-template.service';
import { CreateFavouriteTemplateDto } from './dto/create-favourite-template.dto';
import { Request } from 'express';

@Controller('favourite-templates')
export class FavouriteTemplateController {
  constructor(
    private readonly FavouriteTemplateService: FavouriteTemplateService,
  ) {}

  @Post()
  @Roles(Role.BROKER_FIRM, Role.BROKER)
  async toggle(
    @Req() req: Request,
    @Body() createFavouriteTemplateDto: CreateFavouriteTemplateDto,
  ) {
    const user: any = req?.user;
    const data = JSON.parse(JSON.stringify(createFavouriteTemplateDto));
    const result = await this.FavouriteTemplateService.toggle(
      { ...data },
      user,
    );

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `FavouriteTemplate created successfully`,
      data: result,
    });
  }

  @Get()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async findAll(@Req() req: Request, @Query() query: Record<string, any>) {
    const user = req?.user;
    const result = await this.FavouriteTemplateService.findAll(query, user);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `all FavouriteTemplates found successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async findOne(@Param('id') id: string) {
    const result = await this.FavouriteTemplateService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `single FavouriteTemplate found successfully`,
      data: result,
    });
  }
}
