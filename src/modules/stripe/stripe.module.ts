import { Module } from '@nestjs/common';
import { StripeController } from './stripe.controller';
import { ConfigModule } from '@/config/config.module';

@Module({
  imports: [ConfigModule],
  controllers: [StripeController],
  providers: [],
})
export class StripeModule {}
