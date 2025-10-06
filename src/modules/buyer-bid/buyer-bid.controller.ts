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
import { BuyerBidService } from './buyer-bid.service';
import { CreateBuyerBidDto } from './dto/create-buyer-bid.dto';
import { UpdateBuyerBidDto } from './dto/update-buyer-bid.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';

@Controller('buyer-bids')
export class BuyerBidController {
  constructor(private readonly buyerBidService: BuyerBidService) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.CUSTOMER)
  async create(@Req() req: Request, @Body() paylaod: CreateBuyerBidDto) {
    const user = req?.user;
    const result = await this.buyerBidService.create(user, paylaod);

    return ResponseService.formatResponse({
      statusCode: HttpStatus.CREATED,
      message: `BuyerBid created successfully`,
      data: result,
    });
  }

  @Get()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.CUSTOMER, Role.BROKER)
  async findAll(@Req() req: Request) {
    const result = await this.buyerBidService.findAll(req?.query);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Buyer Bids retrieved successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.buyerBidService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BuyerBid retrieved successfully`,
      data: result,
    });
  }

  @Patch('select-bid/:id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER)
  async select(@Param('id') id: string, @Req() req: Request) {
    const user: any = req?.user;
    const result = await this.buyerBidService.select(id, user);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Buyer Bid selected successfully`,
      data: result,
    });
  }

  @Patch('reject-bid/:id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER)
  async reject(@Param('id') id: string, @Req() req: Request) {
    const user: any = req?.user;
    const result = await this.buyerBidService.reject(id, user);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Buyer Bid rejected successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.CUSTOMER, Role.BROKER)
  async update(
    @Param('id') id: string,
    @Body() paylaod: UpdateBuyerBidDto,
    @Req() req: Request,
  ) {
    const user: any = req?.user;
    const result = await this.buyerBidService.update(id, user, paylaod);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BuyerBid updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.CUSTOMER, Role.BROKER)
  async remove(@Req() req: Request, @Param('id') id: string) {
    const result = await this.buyerBidService.remove(req, id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `BuyerBid deleted successfully`,
      data: result,
    });
  }
}
