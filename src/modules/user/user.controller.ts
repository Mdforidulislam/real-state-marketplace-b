import { Public } from '@/modules/auth/auth.decorator';
import { ResponseService } from '@/utils/response';
import { Body, Controller, Get, HttpStatus, Post, Req } from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UserService } from './user.service';
import { Request } from 'express';
import { CreateUserAdminDto } from './dto/create-admin.dto';
import { CreateBrokerFirmDto } from '../broker-firm/dto/create-broker-firm.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { CreateBrokerDto } from '../broker/dto/create-broker.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UserService) {}

  @Public()
  @Post('create-admin')
  createAdmin(@Body() createAdminDto: CreateUserAdminDto) {
    return this.usersService.createAdmin(createAdminDto);
  }

  @Post('create-broker-firm')
  @Roles(Role.ADMIN)
  createBrokerFirm(@Body() createBrokerFirmDto: CreateBrokerFirmDto) {
    return this.usersService.createBrokerFirm(createBrokerFirmDto);
  }

  @Post('create-broker')
  @Roles(Role.ADMIN, Role.BROKER_FIRM)
  createBroker(@Body() createBrokerDto: CreateBrokerDto, @Req() req: Request) {
    const user: any = req?.user;
    return this.usersService.createBroker(createBrokerDto, user);
  }

  @Public()
  @Post('create-customer')
  createCustomer(@Body() createCustomerDto: CreateCustomerDto) {
    return this.usersService.createCustomer(createCustomerDto);
  }

  @Public()
  @Get('/')
  async getUsers(@Req() req: Request) {
    console.log(req.query);

    const result = await this.usersService.getMany(
      req?.query as Record<string, string>,
    );

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'user retrieved successfully',
      data: result.data,
      meta: result.meta,
    });
  }

  @Public()
  @Get('/')
  async userNameExists(@Req() req: Request) {
    console.log(req.query);

    const result = await this.usersService.userNameExists(
      req?.query?.username as string,
    );

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'username checked successfully',
      data: result,
    });
  }
}
