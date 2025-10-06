// import {
//   Controller,
//   Get,
//   Query,
//   UseGuards,
//   Req
// } from '@nestjs/common';
// import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
// import { AuthGuard } from '@nestjs/passport';
// import { AdminAnalyticsService } from '../services/admin/analytics.service';
// import { MRRBreakdown, MRRData } from '../dto/admin/financial.dto';

// @ApiTags('analytics/admin')
// @Controller('analytics/admin')
// @UseGuards(AuthGuard('jwt'))
// @ApiBearerAuth()
// export class AdminAnalyticsController {
//   constructor(private readonly analyticsService: AdminAnalyticsService) {}

//   @Get('financial/mrr')
//   @ApiOperation({ summary: 'Get MRR data' })
//   async getMRR(): Promise<MRRData> {
//     return this.analyticsService.calculateMRR();
//   }

//   @Get('financial/mrr-breakdown')
//   @ApiOperation({ summary: 'Get MRR breakdown by plan and source' })
//   async getMRRBreakdown(): Promise<MRRBreakdown> {
//     return this.analyticsService.getMRRBreakdown();
//   }

//   @Get('financial/payment-success-rate')
//   @ApiOperation({ summary: 'Get payment success rate metrics' })
//   async getPaymentSuccessRate(): Promise<PaymentSuccessRate> {
//     return this.analyticsService.getPaymentSuccessRate();
//   }

//   @Get('financial/churn-rate')
//   @ApiOperation({ summary: 'Get churn rate metrics' })
//   async getChurnRate(): Promise<ChurnRate> {
//     return this.analyticsService.getChurnRate();
//   }

//   @Get('financial/churn-cohort')
//   @ApiOperation({ summary: 'Get churn cohort analysis' })
//   async getChurnCohortAnalysis(): Promise<ChurnCohort[]> {
//     return this.analyticsService.getChurnCohortAnalysis();
//   }

//   @Get('growth/active-users')
//   @ApiOperation({ summary: 'Get active users and firms metrics' })
//   async getActiveUsers(): Promise<ActiveUsers> {
//     return this.analyticsService.getActiveUsers();
//   }

//   @Get('growth/property-metrics')
//   @ApiOperation({ summary: 'Get property listing metrics' })
//   async getPropertyMetrics(): Promise<PropertyMetrics> {
//     return this.analyticsService.getPropertyMetrics();
//   }

//   @Get('growth/marketplace-efficiency')
//   @ApiOperation({ summary: 'Get marketplace efficiency metrics' })
//   async getMarketplaceEfficiency(): Promise<MarketplaceEfficiency> {
//     return this.analyticsService.getMarketplaceEfficiency();
//   }

//   @Get('growth/feature-adoption')
//   @ApiOperation({ summary: 'Get feature adoption metrics' })
//   async getFeatureAdoption(): Promise<FeatureAdoption> {
//     return this.analyticsService.getFeatureAdoption();
//   }

//   @Get('risk/user-risk')
//   @ApiOperation({ summary: 'Get user risk monitoring metrics' })
//   async getUserRiskMetrics(): Promise<UserRiskMetrics> {
//     return this.analyticsService.getUserRiskMetrics();
//   }

//   @Get('risk/content-quality')
//   @ApiOperation({ summary: 'Get content quality metrics' })
//   async getContentQuality(): Promise<ContentQuality> {
//     return this.analyticsService.getContentQuality();
//   }

//   @Get('risk/goal-achievement')
//   @ApiOperation({ summary: 'Get goal achievement metrics' })
//   async getGoalAchievement(): Promise<GoalAchievement> {
//     return this.analyticsService.getGoalAchievement();
//   }

//   @Get('risk/engagement')
//   @ApiOperation({ summary: 'Get user engagement metrics' })
//   async getEngagementMetrics(): Promise<EngagementMetrics> {
//     return this.analyticsService.getEngagementMetrics();
//   }
// }
