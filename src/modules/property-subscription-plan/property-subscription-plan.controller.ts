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
import { PropertySubscriptionPlanService } from './property-subscription-plan.service';
import { CreatePropertySubscriptionPlanDto } from './dto/create-property-subscription-plan.dto';
import { UpdatePropertySubscriptionPlanDto } from './dto/update-property-subscription-plan.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';
import { Public } from '../auth/auth.decorator';

@Controller('property-subscription-plans')
export class PropertySubscriptionPlanController {
  constructor(
    private readonly propertySubscriptionPlanService: PropertySubscriptionPlanService,
  ) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async create(
    @Body()
    createPropertySubscriptionPlanDto: CreatePropertySubscriptionPlanDto,
  ) {
    const result = await this.propertySubscriptionPlanService.create(
      createPropertySubscriptionPlanDto,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.CREATED,
      message: `PropertySubscriptionPlan created successfully`,
      data: result,
    });
  }

  @Get()
  @Public()
  async findAll(@Req() req: Request) {
    const result = await this.propertySubscriptionPlanService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertySubscriptionPlans retrieved successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id') id: string) {
    const result = await this.propertySubscriptionPlanService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertySubscriptionPlan retrieved successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async update(
    @Param('id') id: string,
    @Body()
    updatePropertySubscriptionPlanDto: UpdatePropertySubscriptionPlanDto,
  ) {
    const result = await this.propertySubscriptionPlanService.update(
      id,
      updatePropertySubscriptionPlanDto,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertySubscriptionPlan updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async remove(@Param('id') id: string) {
    const result = await this.propertySubscriptionPlanService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertySubscriptionPlan deleted successfully`,
      data: result,
    });
  }
}
