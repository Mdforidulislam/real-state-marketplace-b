import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  Query,
  Req,
} from '@nestjs/common';
import { ResponseService } from '@/utils/response';
import { Roles } from '../roles/roles.decorator';
import { Request } from 'express';
import { Role } from '@prisma/client';
import { Public } from '../auth/auth.decorator';
import { BrokerBidService } from './broker-bid.service';
import { CreateBrokerBidDto } from './dto/create-broker-bid.dto';
import { UpdateBrokerBidDto } from './dto/update-broker-bid.dto';

@Controller('broker-bids')
export class BrokerBidController {
  constructor(private readonly BrokerBidService: BrokerBidService) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async create(
    @Req() req: Request,
    @Body() createBrokerBidDto: CreateBrokerBidDto,
  ) {
    const user: any = req?.user;
    const data = JSON.parse(JSON.stringify(createBrokerBidDto));
    const result = await this.BrokerBidService.create(user, { ...data });

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerBid created successfully`,
      data: result,
    });
  }

  @Public()
  @Get()
  // @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async findAll(@Query() query: Record<string, any>) {
    const result = await this.BrokerBidService.findAll(query);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `all BrokerBids found successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Patch('select/:id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.CUSTOMER)
  async selectOne(@Req() req: Request, @Param('id') id: string) {
    const user = req?.user;
    const result = await this.BrokerBidService.select(id, user);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `broker bid selected successfully`,
      data: result,
    });
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async findOne(@Param('id') id: string) {
    const result = await this.BrokerBidService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `single BrokerBid found successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.CUSTOMER)
  async update(
    @Param('id') id: string,
    @Req() req: Request,
    @Body() updateBrokerBidDto?: UpdateBrokerBidDto,
  ) {
    const user = req?.user;
    const data = JSON.parse(JSON.stringify(updateBrokerBidDto));
    const result = await this.BrokerBidService.update(id, user, {
      ...data,
    });

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerBid updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async remove(@Req() req: Request, @Param('id') id: string) {
    const user: any = req?.user;
    const result = await this.BrokerBidService.remove(user, id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BrokerBid deleted successfully`,
      data: result,
    });
  }
}
