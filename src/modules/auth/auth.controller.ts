import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Public } from './auth.decorator';
import { Request, Response } from 'express';
import { ResponseService } from '@/utils/response';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import { JwtService } from '@nestjs/jwt';
import { CriiptoService } from './criipto/criipto.service';
import { ConfigService } from '@/config/config.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private criiptoService: CriiptoService,
  ) {}

  @HttpCode(HttpStatus.OK)
  @Public()
  @Post('login')
  @ApiOperation({ summary: 'User Login' })
  async signIn(@Body() loginDto: LoginDto) {
    const result = await this.authService.login(loginDto);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'User Login successfully',
      data: result,
    });
  }
  @Public()
  @Post('/confirm/bankid-login')
  async confirmBankIdLogin(@Req() req: Request) {
    const result = await this.authService.loginWithBankId(req?.body?.ssn_token);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'Login successfully',
      data: result,
    });
  }
  @Public()
  @Get('/bankid/login')
  @UseGuards(AuthGuard('criiptoLoginRedirect')) // 👈 Use the redirect strategy
  initiateBankIdLogin() {
    // Never reached — Passport redirects user to Criipto
  }
  @Public()
  @Get('/bankid/verify')
  @UseGuards(AuthGuard('criiptoVerifyRedirect')) // 👈 Use the redirect strategy
  verifyBankId() {
    // Never reached — Passport redirects user to Criipto
  }

  // 👇 STEP 2: Handle Redirect Callback from Criipto
  @Public()
  @Get('callback/login')
  async bankIdCallbackLogin(@Req() req: Request, @Res() res: Response) {
    const code = req.query.code;
    if (!code) {
      return res.status(400).send('Missing code');
    }

    const result = await this.criiptoService.handleCallback(
      code as string,
      'login',
    );

    const ssnToken = await this.jwtService.signAsync(
      {
        ssn: result.claims.ssn,
        given_name: result.claims.given_name,
      },
      {
        secret: this.configService.get('JWT_SECRET'), // recommended to use a secret
        expiresIn: '20s', // token expiration (e.g., 60s, "2 days", "10h", "7d")
        issuer: 'my-app', // who issued the token
        audience: 'my-client', // intended recipient
        subject: result.claims.ssn, // unique identifier (optional)
        notBefore: '0', // when token becomes valid
      },
    );

    // 🔑 At this point you should create your own app session/JWT
    // Example: set a cookie with your app token
    // res.cookie('auth_token', appToken, { httpOnly: true });
    return res.redirect(
      `${this.configService.get('FRONTEND_URL')}/login?ssn_token=${ssnToken}&method=login`,
    );
  }
  @Public()
  @Get('callback/verify')
  async bankIdCallbackVerify(@Req() req: Request, @Res() res) {
    const code = req.query.code;
    if (!code) {
      return res.status(400).send('Missing code');
    }

    const result = await this.criiptoService.handleCallback(
      code as string,
      'verify',
    );

    // 🔑 At this point you should create your own app session/JWT
    // Example: set a cookie with your app token
    // res.cookie('auth_token', appToken, { httpOnly: true });
    const ssnToken = await this.jwtService.signAsync(
      {
        ssn: result.claims.ssn,
        given_name: result.claims.given_name,
      },
      {
        secret: this.configService.get('JWT_SECRET'), // recommended to use a secret
        expiresIn: '15s', // token expiration (e.g., 60s, "2 days", "10h", "7d")
        issuer: 'my-app', // who issued the token
        audience: 'my-client', // intended recipient
        subject: result.claims.ssn, // unique identifier (optional)
        notBefore: '0', // when token becomes valid
      },
    );

    return res.redirect(
      `${this.configService.get('FRONTEND_URL')}/verify-bankid?ssn_token=${ssnToken}`,
    );
  }

  @Post('confirm/bankid-verification')
  async verifySnnToken(@Req() req: Request) {
    const result = await this.authService.verifySsnNumber(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'success',
      data: result,
    });
  }

  @Post('fcm-token')
  @Roles(Role.ADMIN, Role.BROKER, Role.BROKER_FIRM, Role.CUSTOMER)
  async setFCMToken(
    @Req() req: Request,
    @Body() tokenDto: { deviceToken: string },
  ) {
    const result = await this.authService.setFCMToken(req, tokenDto);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'FCM token set successfully',
      data: result,
    });
  }

  @Get('get-me')
  async getProfile(@Req() req: Request) {
    const user: any = req?.user;
    const result = await this.authService.getMe(user);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'Getme Found successfully',
      data: result,
    });
  }

  @Post('change-password')
  async changePassword(
    @Body() data: { prevPass: string; newPass: string },
    @Req() req: Request,
  ) {
    const user: any = req?.user;
    const id: string = user?.id;
    const result = await this.authService.changePassword({ ...data, id });

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'Password Changed successfully',
      data: result,
    });
  }

  @Post('forgot-password')
  async forgotPasswod(@Body() data: { email: string }) {
    const result = await this.authService.forgetPassword({
      email: data?.email,
    });
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'Forget Password Mail Sent successfully',
      data: result,
    });
  }

  @Post('reset-password')
  async resetPassword(
    @Headers('authorization') token: string,
    @Body() payload: { prevPass: string; newPass: string },
    @Req() req: Request,
  ) {
    const user: any = req?.user;

    const result = await this.authService.resetPassword({
      token,
      payload: {
        id: user?.id,
        password: payload.newPass,
      },
    });

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'Password Resetted successfully',
      data: result,
    });
  }
}
