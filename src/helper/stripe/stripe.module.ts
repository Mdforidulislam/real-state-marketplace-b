import { Module, Global, DynamicModule } from '@nestjs/common';

import { StripeService } from './stripe.service';
import { ConfigModule } from '@/config/config.module';
import { ConfigService } from '@/config/config.service';

@Global()
@Module({})
export class StripeModule {
  static forRootAsync(): DynamicModule {
    return {
      module: StripeModule,
      imports: [ConfigModule],
      providers: [
        {
          provide: 'STRIPE_SK',
          useFactory: (configService: ConfigService) =>
            configService.get('STRIPE_SK'),
          inject: [ConfigService],
        },
        StripeService,
      ],
      exports: [StripeService],
    };
  }
}
