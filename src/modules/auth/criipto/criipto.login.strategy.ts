// src/auth/bankid.redirect.strategy.ts
import { Injectable, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { CriiptoVerifyRedirectPassportStrategy } from '@criipto/verify-express';
import { Request } from 'express';
import { ParamsDictionary } from 'express-serve-static-core';
import { StrategyCreated, StrategyCreatedStatic } from 'passport';
import { ParsedQs } from 'qs';
import { ConfigService } from '@/config/config.service';

export interface BankIdUser {
  sub: string;
  name?: string;
  email?: string;
  amr?: string[];
}

@Injectable()
export class BankIdLoginRedirectStrategy extends PassportStrategy(
  CriiptoVerifyRedirectPassportStrategy,
  'criiptoLoginRedirect', // 👈 Unique name for this strategy
) {
  private logger = new Logger(BankIdLoginRedirectStrategy.name);
  private configService: ConfigService;
  constructor() {
    const domain = process.env.CRIIPTO_DOMAIN; // 👈 NOT this.configService
    const clientID = process.env.CRIIPTO_CLIENT_ID;
    const clientSecret = process.env.CRIIPTO_CLIENT_SECRET;

    if (!domain || !clientID || !clientSecret) {
      throw new Error('Missing Criipto configuration');
    }

    super({
      domain: domain,
      clientID: clientID,
      clientSecret: clientSecret,
      redirectUri: `/api/v1/auth/callback/login`,
      // redirectUri: `${appUrl}/api/v1/auth/callback`,
      postLogoutRedirectUri: `/`,
      // postLogoutRedirectUri: `${appUrl}/`,

      beforeAuthorize(req, options) {
        console.log(req.query.acr_values, req.query.prompt);
        return {
          ...options,
          acr_values: [
            // 'urn:grn:authn:se:bankid:same-device',
            // 'urn:grn:authn:se:bankid:test',
            // 'urn:grn:authn:se:bankid:another-device',
            // 'urn:grn:authn:se:bankid:another-device:qr',
          ].join(' '),
          prompt: 'login', // Skip QR code → go straight to form
        };
      },
    });
  }
  async authenticate(
    this: StrategyCreated<this, this & StrategyCreatedStatic> & this,
    req: Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>,
    options?: { force?: boolean; failureRedirect?: string },
  ) {
    return super.authenticate(req, options);
  }
  async validate(jwtClaims) {
    return jwtClaims;
  }
}
