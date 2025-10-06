// src/passport/providers/criipto.provider.ts
import { Provider } from '@nestjs/common';
import * as passport from 'passport';
import { CriiptoVerifyRedirectPassportStrategy } from '@criipto/verify-express';

export const CRIIPTO_STRATEGY_NAME = 'criiptoVerifyRedirect';
export const CriiptoStrategyInstance = 'CRIIPTO_STRATEGY_INSTANCE';

export const CriiptoStrategyProvider: Provider[] = [
  {
    provide: CriiptoStrategyInstance,
    useFactory: () => {
      const opts = {
        domain: process.env.CRIIPTO_DOMAIN!,
        clientID: process.env.CRIIPTO_CLIENT_ID!,
        clientSecret: process.env.CRIIPTO_CLIENT_SECRET!,
        redirectUri:
          process.env.CRIIPTO_REDIRECT_PATH || '/auth/criipto/callback',
        postLogoutRedirectUri: process.env.POST_LOGOUT_REDIRECT || '/',
        beforeAuthorize(req, options) {
          return {
            ...options,
            acr_values: (req.query as any).acr_values,
            prompt: (req.query as any).prompt,
          };
        },
      };

      const verify = async (jwtClaims: any) => {
        const pin =
          jwtClaims['https://id.oidc.se/claim/personalIdentityNumber'] ||
          jwtClaims['https://id.oidc.se/claim/coordinationNumber'] ||
          jwtClaims.ssn ||
          jwtClaims.personalNumber;

        return {
          provider: 'criipto',
          sub: jwtClaims.sub,
          name:
            jwtClaims.name ||
            jwtClaims.given_name ||
            jwtClaims.preferred_username,
          email: jwtClaims.email,
          birthdate: jwtClaims.birthdate,
          personalIdentityNumber: pin ?? null,
          acr: jwtClaims.acr,
          amr: jwtClaims.amr,
        };
      };

      const strategy = new CriiptoVerifyRedirectPassportStrategy(opts, verify);
      passport.use(CRIIPTO_STRATEGY_NAME, strategy as any);
      return strategy;
    },
  },
];
