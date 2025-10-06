import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, HttpStatus } from '@nestjs/common';
import { PropertyAnalyticsService } from './property-analytics.service';
import { CreatePropertyAnalyticDto } from './dto/create-property-analytic.dto';
import { UpdatePropertyAnalyticDto } from './dto/update-property-analytic.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { Public } from '../auth/auth.decorator';
import { ResponseService } from '@/utils/response';



@Controller('property-analytics')
export class PropertyAnalyticsController {
  constructor(private readonly propertyAnalyticsService: PropertyAnalyticsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER, Role.CUSTOMER)
 async create(@Body() createPropertyAnalyticDto: CreatePropertyAnalyticDto) {
     const data = JSON.parse(JSON.stringify(createPropertyAnalyticDto));
     const result = await this.propertyAnalyticsService.create(data);
     return ResponseService.formatResponse({
          statusCode: HttpStatus.OK,
          message: `PropertyAnalytics created successfully`,
          data: result,
    });
  }


  @Public()
  @Get()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER, Role.CUSTOMER)
 async findAll() {
    const result = await this.propertyAnalyticsService.findAll();
     return ResponseService.formatResponse({
          statusCode: HttpStatus.OK,
          message: `PropertyAnalytics get successfully`,
          data: result,
    });
  }

  @Public()
  @Get(':id')
async findOne(@Param('id') id: string) {
     const result = await this.propertyAnalyticsService.findOne(id);
     return ResponseService.formatResponse({
          statusCode: HttpStatus.OK,
          message: `PropertyAnalytics get successfully`,
          data: result,
    });
  }

  @Public()
  @Patch(':id')
 async update(@Param('id') id: string, @Body() updatePropertyAnalyticDto: UpdatePropertyAnalyticDto) {

    const data = JSON.parse(JSON.stringify(updatePropertyAnalyticDto));
    const result = await this.propertyAnalyticsService.update(id, data);

    return ResponseService.formatResponse({
          statusCode: HttpStatus.OK,
          message: `PropertyAnalytics updated successfully`,
          data: result,
    });
  }

  @Public()
  @Delete(':id')
 async remove(@Param('id') id: string) {
     const result = await this.propertyAnalyticsService.remove(id);

     return ResponseService.formatResponse({
          statusCode: HttpStatus.OK,
          message: `PropertyAnalytics deleted successfully`,
          data: result,
    });
  }
}
