import { BrevoService } from '@/email/brevo';
import { UserModule } from '@/modules/user/user.module';
import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { BcryptService } from 'src/utils/bcrypt.service';
import { UserService } from '@/modules/user/user.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LocationService } from '../location/location.service';
import { PassportModule } from '@nestjs/passport';
import { BankIdLoginRedirectStrategy } from './criipto/criipto.login.strategy';
import { CriiptoService } from './criipto/criipto.service';
import { BankIdVerifyRedirectStrategy } from './criipto/criipto.verify.strategy';
import { ConfigService } from '@/config/config.service';
export const OIDC_CONFIG = 'OIDC_CONFIG';
@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
    UserModule,
    JwtModule.register({
      global: true,
      signOptions: { expiresIn: '7d' },
    }),
    PassportModule.register({
      defaultStrategy: 'criiptoVerifyRedirect',
      property: 'user', // attaches user to req.user
    }),
    PassportModule.register({
      defaultStrategy: 'criiptoLoginRedirect',
      property: 'user', // attaches user to req.user
    }),
  ],
  providers: [
    AuthService,
    BcryptService,
    UserService,
    ConfigService,
    BrevoService,
    BankIdLoginRedirectStrategy,
    BankIdVerifyRedirectStrategy,
    LocationService,
    CriiptoService,

    // by  using this nest js automatically bind every endpoint with AuthGuard
    // { provide: APP_GUARD, useClass: RolesGuard },
  ],
  controllers: [AuthController],
  exports: [
    AuthService,
    BankIdLoginRedirectStrategy,
    BankIdVerifyRedirectStrategy,
  ],
})
export class AuthModule {}
