// src/bankid/bankid.module.ts
import { Module } from '@nestjs/common';
import { BankIdService } from './bankid.service';

@Module({
  providers: [BankIdService],
  exports: [BankIdService],
})
export class BankIdModule {}
