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
} from '@nestjs/common';
import { PropertySubscriptionPlanPriceService } from './property-subscription-plan-price.service';
import { CreatePropertySubscriptionPlanPriceDto } from './dto/create-property-subscription-plan-price.dto';
import { UpdatePropertySubscriptionPlanPriceDto } from './dto/update-property-subscription-plan-price.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';

@Controller('property-subscription-plan-prices')
export class PropertySubscriptionPlanPriceController {
  constructor(
    private readonly propertySubscriptionPlanPriceService: PropertySubscriptionPlanPriceService,
  ) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async create(
    @Body()
    createPropertySubscriptionPlanPriceDto: CreatePropertySubscriptionPlanPriceDto,
  ) {
    const result = await this.propertySubscriptionPlanPriceService.create(
      createPropertySubscriptionPlanPriceDto,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.CREATED,
      message: `PropertySubscriptionPlanPrice created successfully`,
      data: result,
    });
  }

  @Get()
  async findAll(@Req() req: Request) {
    const result = await this.propertySubscriptionPlanPriceService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertySubscriptionPlanPrices retrieved successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.propertySubscriptionPlanPriceService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertySubscriptionPlanPrice retrieved successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async update(
    @Param('id') id: string,
    @Body()
    updatePropertySubscriptionPlanPriceDto: UpdatePropertySubscriptionPlanPriceDto,
  ) {
    const result = await this.propertySubscriptionPlanPriceService.update(
      id,
      updatePropertySubscriptionPlanPriceDto,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertySubscriptionPlanPrice updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async remove(@Param('id') id: string) {
    const result = await this.propertySubscriptionPlanPriceService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertySubscriptionPlanPrice deleted successfully`,
      data: result,
    });
  }
}
