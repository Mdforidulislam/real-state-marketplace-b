// src/bankid/bankid.service.ts
import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as https from 'https';
import { readFileSync } from 'fs';
import { join } from 'path';
import { CreateBankidDto } from './dto/create-bankid.dto';

@Injectable()
export class BankIdService {
  private readonly BASE_URL = 'https://appapi2.test.bankid.com/rp/v6.0';

  private readonly httpsAgent = new https.Agent({
    cert: readFileSync(join(__dirname, '../../certs/client.pem')),
    key: readFileSync(join(__dirname, '../../certs/client.key')),
    ca: readFileSync(join(__dirname, '../../certs/ca.pem')), // Optional
    rejectUnauthorized: true,
  });

  async authenticate(dto: CreateBankidDto)  {
    const payload: any = {
      endUserIp: dto.endUserIp,
      returnUrl: dto.returnUrl,
      returnRisk: dto.returnRisk ?? true,
      userVisibleData: dto.userVisibleData,
      userVisibleDataFormat: dto.userVisibleDataFormat,
      web: {
        referringDomain: 'yourdomain.com',
        userAgent: 'NestJS/BankID',
        deviceIdentifier: 'device-id-abc123',
      },
    };

    if (dto.personalNumber) {
      payload.requirement = {
        personalNumber: dto.personalNumber,
      };
    }

    const response = await axios.post(`${this.BASE_URL}/auth`, payload, {
      httpsAgent: this.httpsAgent,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return response.data;
  }

  async collect(orderRef: string) {
    const response = await axios.post(
      `${this.BASE_URL}/collect`,
      { orderRef },
      {
        httpsAgent: this.httpsAgent,
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );

    return response.data;
  }

  async cancel(orderRef: string) {
    const response = await axios.post(
      `${this.BASE_URL}/cancel`,
      { orderRef },
      {
        httpsAgent: this.httpsAgent,
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );

    return response.data;
  }
}
