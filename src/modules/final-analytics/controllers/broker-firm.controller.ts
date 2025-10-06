import { Controller, Get, Query, Req, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { BrokerFirmAnalyticsService } from '../services/broker-firm/analytics.service';
import {
  BidAnalysis,
  BoostingROI,
  SalesPerformance,
} from '../dto/broker-firm/sales.dto';
import {
  BrokerPerformance,
  GoalTracking,
  TaskEfficiency,
} from '../dto/broker-firm/performance.dto';
import {
  DocumentIntelligence,
  PricingIntelligence,
  PropertyPerformance,
} from '../dto/broker-firm/market.dto';
import { Roles } from '@/modules/roles/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('analytics/broker-firm')
@Controller('analytics/broker-firm')
@Roles(Role.BROKER_FIRM, Role.ADMIN, Role.SUPER_ADMIN)
export class BrokerFirmAnalyticsController {
  constructor(private readonly analyticsService: BrokerFirmAnalyticsService) {}

  @Get(':firmId/sales/performance')
  @ApiOperation({ summary: 'Get sales performance metrics for a broker firm' })
  @ApiParam({ name: 'firmId', description: 'Broker Firm ID' })
  async getSalesPerformance(
    @Req() req,
    @Query('firmId') firmId?: string,
  ): Promise<SalesPerformance> {
    const actualFirmId = firmId || this.getFirmIdFromUser(req.user);
    return this.analyticsService.getSalesPerformance(actualFirmId);
  }

  @Get(':firmId/sales/bid-analysis')
  @ApiOperation({ summary: 'Get bid analysis metrics for a broker firm' })
  @ApiParam({ name: 'firmId', description: 'Broker Firm ID' })
  async getBidAnalysis(
    @Req() req,
    @Query('firmId') firmId?: string,
  ): Promise<BidAnalysis> {
    const actualFirmId = firmId || this.getFirmIdFromUser(req.user);
    return this.analyticsService.getBidAnalysis(actualFirmId);
  }

  @Get(':firmId/sales/boosting-roi')
  @ApiOperation({ summary: 'Get boosting ROI metrics for a broker firm' })
  @ApiParam({ name: 'firmId', description: 'Broker Firm ID' })
  async getBoostingROI(
    @Req() req,
    @Query('firmId') firmId?: string,
  ): Promise<BoostingROI> {
    const actualFirmId = firmId || this.getFirmIdFromUser(req.user);
    return this.analyticsService.getBoostingROI(actualFirmId);
  }

  @Get(':firmId/performance/brokers')
  @ApiOperation({ summary: 'Get broker performance metrics for a broker firm' })
  @ApiParam({ name: 'firmId', description: 'Broker Firm ID' })
  async getBrokerPerformance(
    @Req() req,
    @Query('firmId') firmId?: string,
  ): Promise<BrokerPerformance> {
    const actualFirmId = firmId || this.getFirmIdFromUser(req.user);
    return this.analyticsService.getBrokerPerformance(actualFirmId);
  }

  @Get(':firmId/performance/goals')
  @ApiOperation({ summary: 'Get goal tracking metrics for a broker firm' })
  @ApiParam({ name: 'firmId', description: 'Broker Firm ID' })
  async getGoalTracking(
    @Req() req,
    @Query('firmId') firmId?: string,
  ): Promise<GoalTracking> {
    const actualFirmId = firmId || this.getFirmIdFromUser(req.user);
    return this.analyticsService.getGoalTracking(actualFirmId);
  }

  @Get(':firmId/performance/tasks')
  @ApiOperation({ summary: 'Get task efficiency metrics for a broker firm' })
  @ApiParam({ name: 'firmId', description: 'Broker Firm ID' })
  async getTaskEfficiency(
    @Req() req,
    @Query('firmId') firmId?: string,
  ): Promise<TaskEfficiency> {
    const actualFirmId = firmId || this.getFirmIdFromUser(req.user);
    return this.analyticsService.getTaskEfficiency(actualFirmId);
  }

  @Get(':firmId/market/properties')
  @ApiOperation({
    summary: 'Get property performance metrics for a broker firm',
  })
  @ApiParam({ name: 'firmId', description: 'Broker Firm ID' })
  async getPropertyPerformance(
    @Req() req,
    @Query('firmId') firmId?: string,
  ): Promise<PropertyPerformance> {
    const actualFirmId = firmId || this.getFirmIdFromUser(req.user);
    return this.analyticsService.getPropertyPerformance(actualFirmId);
  }

  @Get(':firmId/market/pricing')
  @ApiOperation({
    summary: 'Get pricing intelligence metrics for a broker firm',
  })
  @ApiParam({ name: 'firmId', description: 'Broker Firm ID' })
  async getPricingIntelligence(
    @Req() req,
    @Query('firmId') firmId?: string,
  ): Promise<PricingIntelligence> {
    const actualFirmId = firmId || this.getFirmIdFromUser(req.user);
    return this.analyticsService.getPricingIntelligence(actualFirmId);
  }

  @Get(':firmId/market/documents')
  @ApiOperation({
    summary: 'Get document intelligence metrics for a broker firm',
  })
  @ApiParam({ name: 'firmId', description: 'Broker Firm ID' })
  async getDocumentIntelligence(
    @Req() req,
    @Query('firmId') firmId?: string,
  ): Promise<DocumentIntelligence> {
    const actualFirmId = firmId || this.getFirmIdFromUser(req.user);
    return this.analyticsService.getDocumentIntelligence(actualFirmId);
  }

  private getFirmIdFromUser(user: any): string {
    if (user.role === 'BROKER_FIRM' && user.id) {
      return user.id;
    }

    throw new NotFoundException('Broker firm ID not found in user data');
  }
}
