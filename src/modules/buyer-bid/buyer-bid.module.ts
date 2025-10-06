import { Module } from '@nestjs/common';
import { BuyerBidService } from './buyer-bid.service';
import { BuyerBidController } from './buyer-bid.controller';
import { PrismaHelperService } from '@/utils/is_existance';
import { NotificationService } from '../notification/notification.service';
import { AppEvents } from '@/events/app-events.service';

@Module({
  controllers: [BuyerBidController],
  providers: [
    BuyerBidService,
    PrismaHelperService,
    NotificationService,
    AppEvents,
  ],
})
export class BuyerBidModule {}
