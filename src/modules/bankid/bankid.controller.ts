import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { CreateBankidDto } from './dto/create-bankid.dto';
import { BankIdService } from './bankid.service';

@Controller('bankids')
export class BankidController {
  constructor(private readonly bankidService: BankIdService) {}

  @Post('auth')
  authBankId(@Body() dto: CreateBankidDto) {
    return this.bankidService.authenticate(dto);
  }

  @Post('collect')
  collectStatus(@Body('orderRef') orderRef: string) {
    return this.bankidService.collect(orderRef);
  }
}
