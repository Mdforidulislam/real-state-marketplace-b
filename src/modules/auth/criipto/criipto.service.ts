import {
  Injectable,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import axios from 'axios';
import { JwksClient } from 'jwks-rsa';
import { CriiptoAuthResult } from '../types/auth.types';
import { ConfigService } from '@/config/config.service';

@Injectable()
export class CriiptoService {
  private readonly domain: string;
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly redirectUri: string;
  private readonly jwks;

  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {
    this.domain = this.configService.get('CRIIPTO_DOMAIN')!;
    this.clientId = this.configService.get('CRIIPTO_CLIENT_ID')!;
    this.clientSecret = this.configService.get('CRIIPTO_CLIENT_SECRET')!;
    this.redirectUri = `${this.configService.get('APP_URL')}/api/v1/auth/callback`;

    this.jwks = new JwksClient({
      jwksUri: `https://${this.domain}/.well-known/jwks.json`,
    });
  }

  /**
   * Exchange the authorization code for tokens
   */
  private async exchangeCodeForTokens(code: string, path: 'login' | 'verify') {
    console.log({ url: this.redirectUri });
    const params = new URLSearchParams();
    params.append('grant_type', 'authorization_code');
    params.append('code', code);
    params.append('redirect_uri', `${this.redirectUri}/${path}`);
    params.append('client_id', this.clientId);
    params.append('client_secret', this.clientSecret); // ✅ no encodeURIComponent

    const tokenRes = await axios.post(
      `https://${this.domain}/oauth2/token`,
      params.toString(),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      },
    );

    return tokenRes.data;
  }

  /**
   * Validate and verify the ID token using JWKS
   */
  private async verifyIdToken(idToken: string) {
    const decoded = this.jwtService.decode(idToken, { complete: true }) as any;
    if (!decoded || !decoded.header) {
      throw new UnauthorizedException('Invalid ID token');
    }

    const kid = decoded.header.kid;
    const key = await this.jwks.getSigningKey(kid);
    const signingKey = key.getPublicKey();

    try {
      // RS256 requires the public key
      return this.jwtService.verify(idToken, {
        secret: signingKey,
        audience: this.clientId,
        issuer: `https://${this.domain}`,
        algorithms: ['RS256'], // must specify RS256
      });
    } catch (err) {
      console.error('ID token verification error:', err);
      throw new UnauthorizedException('Invalid ID token signature');
    }
  }

  /**
   * Retrieve user profile from Criipto
   */
  private async getUserInfo(accessToken: string) {
    const res = await axios.get(`https://${this.domain}/oauth2/userinfo`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return res.data;
  }

  /**
   * Main callback handler
   */
  async handleCallback(
    code: string,
    path: 'login' | 'verify',
  ): Promise<CriiptoAuthResult> {
    try {
      const { access_token, id_token } = await this.exchangeCodeForTokens(
        code,
        path,
      );

      if (!id_token) {
        throw new UnauthorizedException('No ID token received');
      }

      const verifiedIdToken = await this.verifyIdToken(id_token);
      const userProfile = await this.getUserInfo(access_token);

      // 👉 Upsert user in your DB here
      // Example:
      // let user = await this.userService.findBySub(verifiedIdToken.sub);
      // if (!user) {
      //   user = await this.userService.create({
      //     sub: verifiedIdToken.sub,
      //     email: verifiedIdToken.email,
      //     ...userProfile,
      //   });
      // }

      return {
        tokens: { access_token, id_token },
        claims: verifiedIdToken,
        profile: userProfile,
      };
    } catch (err) {
      console.error(
        'Criipto callback error:',
        err.response?.data || err.message,
      );
      throw new InternalServerErrorException('Authentication failed');
    }
  }
}
