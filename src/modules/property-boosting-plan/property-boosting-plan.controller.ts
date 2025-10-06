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
import { PropertyBoostingPlanService } from './property-boosting-plan.service';
import { CreatePropertyBoostingPlanDto } from './dto/create-property-boosting-plan.dto';
import { UpdatePropertyBoostingPlanDto } from './dto/update-property-boosting-plan.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';
import { Public } from '../auth/auth.decorator';

@Controller('property-boosting-plans')
export class PropertyBoostingPlanController {
  constructor(
    private readonly propertyBoostingPlanService: PropertyBoostingPlanService,
  ) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async create(
    @Body() createPropertyBoostingPlanDto: CreatePropertyBoostingPlanDto,
  ) {
    const result = await this.propertyBoostingPlanService.create(
      createPropertyBoostingPlanDto,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.CREATED,
      message: `PropertyBoostingPlan created successfully`,
      data: result,
    });
  }

  @Get()
  @Public()
  async findAll(@Req() req: Request) {
    const result = await this.propertyBoostingPlanService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertyBoostingPlans retrieved successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.propertyBoostingPlanService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertyBoostingPlan retrieved successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async update(
    @Param('id') id: string,
    @Body() updatePropertyBoostingPlanDto: UpdatePropertyBoostingPlanDto,
  ) {
    const result = await this.propertyBoostingPlanService.update(
      id,
      updatePropertyBoostingPlanDto,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertyBoostingPlan updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async remove(@Param('id') id: string) {
    const result = await this.propertyBoostingPlanService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `PropertyBoostingPlan deleted successfully`,
      data: result,
    });
  }
}
