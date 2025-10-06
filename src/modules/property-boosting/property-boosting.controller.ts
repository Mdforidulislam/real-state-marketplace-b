import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  Req,
  // RawBody,
} from '@nestjs/common';
import { PropertyBoostingService } from './property-boosting.service';
import { CreatePropertyBoostingDto } from './dto/create-property-boosting.dto';
import { UpdatePropertyBoostingDto } from './dto/update-property-boosting.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';
// import { Public } from '../auth/auth.decorator';
import { StripeService } from '@/helper/stripe/stripe.service';
import { Public } from '../auth/auth.decorator';
import { ConfigService } from '@/config/config.service';
// import { ApiError } from '@/utils/api_error';

@Controller('property-boostings')
export class PropertyBoostingController {
  constructor(
    private readonly propertyBoostingService: PropertyBoostingService,
    private stripeService: StripeService,
    private config: ConfigService,
  ) {}

  @Post()
  @Roles(Role.CUSTOMER)
  async create(
    @Body() createPropertyBoostingDto: CreatePropertyBoostingDto,
    @Req() req: Request,
  ) {
    const result = await this.propertyBoostingService.create(
      createPropertyBoostingDto,
      req,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.CREATED,
      message: `PropertyBoosting created successfully`,
      data: result,
    });
  }

  @Get()
  @Public()
  async findAll(@Req() req: Request) {
    const result = await this.propertyBoostingService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertyBoostings retrieved successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.propertyBoostingService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertyBoosting retrieved successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async update(
    @Param('id') id: string,
    @Body() updatePropertyBoostingDto: UpdatePropertyBoostingDto,
  ) {
    const result = await this.propertyBoostingService.update(
      id,
      updatePropertyBoostingDto,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertyBoosting updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async remove(@Param('id') id: string) {
    const result = await this.propertyBoostingService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertyBoosting deleted successfully`,
      data: result,
    });
  }
}
