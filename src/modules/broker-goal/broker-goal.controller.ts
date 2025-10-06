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
import { BrokerGoalService } from './broker-goal.service';
import { CreateBrokerGoalDto } from './dto/create-broker-goal.dto';
import { UpdateBrokerGoalDto } from './dto/update-broker-goal.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';

@Controller('broker-goals')
export class BrokerGoalController {
  constructor(private readonly brokerGoalService: BrokerGoalService) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM)
  async create(@Body() createBrokerGoalDto: CreateBrokerGoalDto) {
    const result = await this.brokerGoalService.create(createBrokerGoalDto);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.CREATED,
      message: `BrokerGoal created successfully`,
      data: result,
    });
  }

  @Get()
  async findAll(@Req() req: Request) {
    const result = await this.brokerGoalService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerGoals retrieved successfully`,
      meta: result?.meta,
      data: result?.data,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.brokerGoalService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerGoal retrieved successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM)
  async update(
    @Param('id') id: string,
    @Body() updateBrokerGoalDto: UpdateBrokerGoalDto,
  ) {
    const result = await this.brokerGoalService.update(id, updateBrokerGoalDto);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerGoal updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM)
  async remove(@Param('id') id: string) {
    const result = await this.brokerGoalService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerGoal deleted successfully`,
      data: result,
    });
  }
}
