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
import { BookingService } from './booking.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';

@Controller('bookings')
@Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.CUSTOMER)
export class BookingController {
  constructor(private bookingService: BookingService) {}

  @Post()
  async create(
    @Req() req: Request,
    @Body() createBookingDto: CreateBookingDto,
  ) {
    const user = req?.user;
    const result = await this.bookingService.create(user, createBookingDto);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Booking created successfully`,
      data: result,
    });
  }

  @Get()
  async findAll(@Query() query: Record<string, any>, @Req() req: Request) {
    const result = await this.bookingService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Bookings found successfully`,
      meta: result?.meta,
      data: result.data,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.bookingService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Booking found successfully`,
      data: result,
    });
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Req() req: Request,
    @Body() updateBookingDto: UpdateBookingDto,
  ) {
    const user: any = req?.user;
    const result = await this.bookingService.update(id, user, updateBookingDto);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Booking updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const result = await this.bookingService.remove(id);

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Booking deleted successfully`,
      data: result,
    });
  }
}
