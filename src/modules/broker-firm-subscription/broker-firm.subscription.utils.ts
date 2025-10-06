import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/helper/prisma.service';
import { StripeService } from '@/helper/stripe/stripe.service';
import { ConfigService } from '@/config/config.service';

@Injectable()
export class BrokerFirmUtilsService {
  private readonly logger = new Logger(BrokerFirmUtilsService.name);
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private stripeService: StripeService,
  ) {}
}
