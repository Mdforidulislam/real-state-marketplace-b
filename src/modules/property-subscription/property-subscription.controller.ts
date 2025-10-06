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

import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';
// import { ApiError } from '@/utils/api_error';
import { StripeService } from '@/helper/stripe/stripe.service';
// import { Public } from '../auth/auth.decorator';
import { PropertySubscriptionService } from './property-subscription.service';
import { CreatePropertySubscriptionDto } from './dto/create-property-subscription.dto';
import { UpdatePropertySubscriptionDto } from './dto/update-property-subscription.dto';
import { ConfigService } from '@/config/config.service';

@Controller('property-subscriptions')
export class PropertySubscriptionController {
  constructor(
    private readonly propertySubscriptionService: PropertySubscriptionService,
    private stripeService: StripeService,
    private config: ConfigService,
  ) {}

  @Post()
  @Roles(Role.CUSTOMER)
  async create(
    @Body() payload: CreatePropertySubscriptionDto,
    @Req() req: Request,
  ) {
    const result = await this.propertySubscriptionService.create(payload, req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.CREATED,
      message: `PropertySubscription created successfully`,
      data: result,
    });
  }

  @Get()
  async findAll(@Req() req: Request) {
    const result = await this.propertySubscriptionService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertySubcriptions retrieved successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.propertySubscriptionService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertySubcription retrieved successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async update(
    @Param('id') id: string,
    @Body() updatePropertySubcriptionDto: UpdatePropertySubscriptionDto,
  ) {
    const result = await this.propertySubscriptionService.update(
      id,
      updatePropertySubcriptionDto,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertySubcription updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async remove(@Param('id') id: string) {
    const result = await this.propertySubscriptionService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertySubcription deleted successfully`,
      data: result,
    });
  }
}
