import { AppEvents } from '@/events/app-events.service';
import { CronJobService } from '@/helper/cron_jobs';
import { FileService } from '@/helper/file.service';
import { FirebaseModule } from '@/helper/firebase.module';
import { PrismaModule } from '@/helper/prisma.module';
import { StripeModule } from '@/helper/stripe/stripe.module';
import { AdminModule } from '@/modules/admin/admin.module';
import { AnalyticsModule } from '@/modules/analytics/analytics.module';
import { AuthGuard } from '@/modules/auth/auth.guard';
import { AuthModule } from '@/modules/auth/auth.module';
import { BankinfoModule } from '@/modules/bankinfo/bankinfo.module';
import { BlogModule } from '@/modules/blog/blog.module';
import { BookingModule } from '@/modules/booking/booking.module';
import { BrokerBidModule } from '@/modules/broker-bid/broker-bid.module';
import { BrokerFirmSubscriptionPlanModule } from '@/modules/broker-firm-subscription-plan/broker-firm-subscription-plan.module';
import { BrokerFirmSubscriptionModule } from '@/modules/broker-firm-subscription/broker-firm-subscription.module';
import { BrokerFirmModule } from '@/modules/broker-firm/broker-firm.module';
import { BrokerGoalModule } from '@/modules/broker-goal/broker-goal.module';
import { BrokerScheduleModule } from '@/modules/broker-schedule/broker-schedule.module';
import { BrokerModule } from '@/modules/broker/broker.module';
import { BuyerBidModule } from '@/modules/buyer-bid/buyer-bid.module';
import { ChatModule } from '@/modules/chat/chat.module';
import { CustomerModule } from '@/modules/customer/customer.module';
import { FavouritePropertyModule } from '@/modules/favourite-property/favourite-property.module';
import { FavouriteTemplateModule } from '@/modules/favourite-template/favourite-template.module';
import { FileModule } from '@/modules/file/file.module';
import { FinalAnalyticModule } from '@/modules/final-analytics/analytics.module';
import { LocationModule } from '@/modules/location/location.module';
import { LocationService } from '@/modules/location/location.service';
import { NotificationModule } from '@/modules/notification/notification.module';
import { NotificationService } from '@/modules/notification/notification.service';
import { PropertyAnalyticsModule } from '@/modules/property-analytics/property-analytics.module';
import { PropertyBoostingPlanModule } from '@/modules/property-boosting-plan/property-boosting-plan.module';
import { PropertyBoostingModule } from '@/modules/property-boosting/property-boosting.module';
import { PropertyDocumentModule } from '@/modules/property-document/property-document.module';
import { PropertySubscriptionPlanPriceModule } from '@/modules/property-subscription-plan-price/property-subscription-plan-price.module';
import { PropertySubscriptionPlanModule } from '@/modules/property-subscription-plan/property-subscription-plan.module';
import { PropertySubscriptionModule } from '@/modules/property-subscription/property-subscription.module';
import { PropertyModule } from '@/modules/property/property.module';
import { RolesGuard } from '@/modules/roles/roles.guard';
import { RoomModule } from '@/modules/room/room.module';
import { SearchModule } from '@/modules/search/search.module';
import { TaskModule } from '@/modules/task/task.module';
import { TemplateModule } from '@/modules/template/template.module';
import { UserModule } from '@/modules/user/user.module';
import { UserService } from '@/modules/user/user.service';
import { WebhookModule } from '@/modules/webhook/webhook.module';
import { AdminInitService } from '@/utils/admin.init';
import { BcryptService } from '@/utils/bcrypt.service';
import { GlobalExceptionFilter } from '@/utils/global_exception';
import { PrismaHelperService } from '@/utils/is_existance';
import { WebsocketGateway } from '@/ws/socket.io.service';
import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { ConfigService } from '@/config/config.service';
import { ConfigModule } from '@/config/config.module';

@Module({
  imports: [
    PrismaModule,
    EventEmitterModule.forRoot(),
    StripeModule.forRootAsync(),
    ConfigModule,
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'short',
          ttl: 1000,
          limit: 100,
        },
        {
          name: 'medium',
          ttl: 10000,
          limit: 1000,
        },
        {
          name: 'long',
          ttl: 600000,
          limit: 1000,
        },
      ],
    }),
    AuthModule,
    UserModule,
    AdminModule,
    BrokerFirmModule,
    CustomerModule,
    RoomModule,
    TemplateModule,
    PropertyModule,
    TaskModule,
    PropertyBoostingPlanModule,
    BrokerBidModule,
    FavouriteTemplateModule,
    PropertyDocumentModule,
    PropertyAnalyticsModule,
    BlogModule,
    BrokerModule,
    AnalyticsModule,
    BankinfoModule,
    BookingModule,
    BrokerFirmSubscriptionPlanModule,
    PropertySubscriptionPlanModule,
    FavouritePropertyModule,
    BrokerGoalModule,
    FileModule,
    ChatModule,
    BrokerFirmSubscriptionModule,
    PropertySubscriptionModule,
    PropertyBoostingModule,
    PropertySubscriptionPlanPriceModule,
    WebhookModule,
    BrokerScheduleModule,
    StripeModule,
    FinalAnalyticModule,
    LocationModule,
    SearchModule,
    FirebaseModule,
    NotificationModule,
    BuyerBidModule,
    ConfigModule,
  ],
  controllers: [AppController],
  providers: [
    UserService,
    BcryptService,
    FileService,
    PrismaHelperService,
    AdminInitService,
    WebsocketGateway,
    CronJobService,
    LocationService,
    NotificationService,
    AppEvents,
    ConfigService,

    { provide: APP_FILTER, useClass: GlobalExceptionFilter },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
