import { Controller, Get, HttpStatus, Query, Req } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { Public } from '../auth/auth.decorator';
import { ResponseService } from '@/utils/response';
import { Role } from '@prisma/client';
import { Roles } from '../roles/roles.decorator';
import { Request } from 'express';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Public()
  @Get(`admin-overview`)
  // @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async findAll(@Query() query: Record<string, any>) {
    const result = await this.analyticsService.adminOverview(query);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Admin Overview Analyticss found successfully`,
      data: result,
    });
  }

  @Get('admin-economic')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async adminEconomic(@Query() query: Record<string, any>) {
    const result = await this.analyticsService.adminEconomic(query);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Admin Economic Analyticss found successfully`,
      data: result,
    });
  }

  @Get('common-overview')
  @Roles(Role.ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async commonOverview(
    @Query() query: Record<string, any>,
    @Req() req: Request,
  ) {
    const result = await this.analyticsService.commonOverview(query, req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Common Overview Analyticss found successfully`,
      data: result,
    });
  }

  @Get('brokerFirm-overview')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM)
  async brokerFirmOverview(@Req() req: Request) {
    const result = await this.analyticsService.brokerFirmOverview(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Broker Firm Overview Analyticss found successfully`,
      data: result,
    });
  }

  @Get('broker-overview')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM)
  async brokerOverview(@Req() req: Request) {
    const result = await this.analyticsService.brokerOverview(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Broker Overview Analyticss found successfully`,
      data: result,
    });
  }

  @Get('/broker-leads')
  @Roles(Role.ADMIN, Role.BROKER, Role.SUPER_ADMIN)
  async getLeads(@Req() req: Request) {
    const result = await this.analyticsService.brokerLeads(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'Leads retrieved succesfully',
      data: result,
    });
  }
  @Get('/broker-sales-graph')
  @Roles(Role.ADMIN, Role.BROKER, Role.SUPER_ADMIN)
  async brokerSalesGraph(@Req() req: Request) {
    const result = await this.analyticsService.brokerSalesGraph(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: 'Sales grap retrieved succesfully',
      data: result,
    });
  }
}
