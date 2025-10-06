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
import { BrokerFirmSubscriptionService } from './broker-firm-subscription.service';
import { CreateBrokerFirmSubscriptionDto } from './dto/create-broker-firm-subscription.dto';
import { UpdateBrokerFirmSubscriptionDto } from './dto/update-broker-firm-subscription.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';
import { StripeService } from '@/helper/stripe/stripe.service';
import { ConfigService } from '@/config/config.service';
// import { ApiError } from '@/utils/api_error';
// import { Public } from '../auth/auth.decorator';

@Controller('broker-firm-subscriptions')
export class BrokerFirmSubscriptionController {
  constructor(
    private readonly brokerFirmSubscriptionService: BrokerFirmSubscriptionService,
    private stripeService: StripeService,
    private config: ConfigService,
  ) {}

  @Post()
  @Roles(Role.BROKER_FIRM)
  async create(
    @Body() createBrokerFirmSubscriptionDto: CreateBrokerFirmSubscriptionDto,
    @Req() req: Request,
  ) {
    const result = await this.brokerFirmSubscriptionService.create(
      createBrokerFirmSubscriptionDto,
      req,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.CREATED,
      message: `Link generated successfully`,
      data: result,
    });
  }

  @Get()
  async findAll(@Req() req: Request) {
    const result = await this.brokerFirmSubscriptionService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerFirmSubscriptions retrieved successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.brokerFirmSubscriptionService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerFirmSubscription retrieved successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async update(
    @Param('id') id: string,
    @Body() updateBrokerFirmSubscriptionDto: UpdateBrokerFirmSubscriptionDto,
  ) {
    const result = await this.brokerFirmSubscriptionService.update(
      id,
      updateBrokerFirmSubscriptionDto,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerFirmSubscription updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async remove(@Param('id') id: string) {
    const result = await this.brokerFirmSubscriptionService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerFirmSubscription deleted successfully`,
      data: result,
    });
  }
}
