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
import { BrokerFirmSubscriptionPlanService } from './broker-firm-subscription-plan.service';
import { CreateBrokerFirmSubscriptionPlanDto } from './dto/create-broker-firm-subscription-plan.dto';
import { UpdateBrokerFirmSubscriptionPlanDto } from './dto/update-broker-firm-subscription-plan.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';
import { Public } from '../auth/auth.decorator';

@Controller('broker-firm-subscription-plan')
export class BrokerFirmSubscriptionPlanController {
  constructor(
    private readonly brokerFirmSubscriptionPlanService: BrokerFirmSubscriptionPlanService,
  ) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async create(
    @Body()
    createBrokerFirmSubscriptionPlanDto: CreateBrokerFirmSubscriptionPlanDto,
  ) {
    const result = await this.brokerFirmSubscriptionPlanService.create(
      createBrokerFirmSubscriptionPlanDto,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.CREATED,
      message: `Plan created successfully`,
      data: result,
    });
  }

  @Get()
  @Public()
  async findAll(@Req() req: Request) {
    const result = await this.brokerFirmSubscriptionPlanService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Plan retreived successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id') id: string) {
    const result = await this.brokerFirmSubscriptionPlanService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Plan retreived successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async update(
    @Param('id') id: string,
    @Body()
    updateBrokerFirmSubscriptionPlanDto: UpdateBrokerFirmSubscriptionPlanDto,
  ) {
    const result = await this.brokerFirmSubscriptionPlanService.update(
      id,
      updateBrokerFirmSubscriptionPlanDto,
    );

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Plan updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const result = await this.brokerFirmSubscriptionPlanService.remove(id);

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Plan deleted successfully`,
      data: result,
    });
  }
}
