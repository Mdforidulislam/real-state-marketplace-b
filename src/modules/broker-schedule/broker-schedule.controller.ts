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
  Query,
} from '@nestjs/common';
import { BrokerScheduleService } from './broker-schedule.service';
import { CreateBrokerScheduleDto } from './dto/create-broker-schedule.dto';
import { UpdateBrokerScheduleDto } from './dto/update-broker-schedule.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';

@Controller('broker-schedules')
export class BrokerScheduleController {
  constructor(private readonly brokerScheduleService: BrokerScheduleService) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER, Role.BROKER_FIRM)
  async create(@Body() createBrokerScheduleDto: CreateBrokerScheduleDto) {
    const result = await this.brokerScheduleService.create(
      createBrokerScheduleDto,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.CREATED,
      message: `BrokerSchedule created successfully`,
      data: result,
    });
  }

  @Get()
  async findAll(@Req() req: Request) {
    const result = await this.brokerScheduleService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerSchedules retrieved successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get('available-bookings/:id')
  async getAvailableSlots(
    @Param('id') id: string,
    @Query() query: Record<string, any>,
  ) {
    const result = await this.brokerScheduleService.getAvailableSlots(
      id,
      query?.date,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `available booking solts found successfully`,
      data: result,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.brokerScheduleService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerSchedule retrieved successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER, Role.BROKER_FIRM)
  async update(
    @Param('id') id: string,
    @Body() updateBrokerScheduleDto: UpdateBrokerScheduleDto,
  ) {
    const result = await this.brokerScheduleService.update(
      id,
      updateBrokerScheduleDto,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerSchedule updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async remove(@Param('id') id: string) {
    const result = await this.brokerScheduleService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerSchedule deleted successfully`,
      data: result,
    });
  }

  // @Get(':id')
  // async getAvailableSlots(@Req() req: Request) {
  //   const result = await this.brokerScheduleService.getAvailableSlots(req);
  //   return ResponseService.formatResponse({
  //     statusCode: HttpStatus.OK,
  //     message: `BrokerSchedule retrieved successfully`,
  //     data: result,
  //   });
  // }
}
