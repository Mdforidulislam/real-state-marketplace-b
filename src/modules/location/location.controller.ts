import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  HttpStatus,
  Req,
  Query,
} from '@nestjs/common';
import { LocationService } from './location.service';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { Roles } from '../roles/roles.decorator';
import { LocationType, Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';
import { Public } from '../auth/auth.decorator';

@Controller('locations')
export class LocationController {
  constructor(private readonly locationService: LocationService) {}
  @Post()
  @Public()
  async create(@Body() createLocationDto: CreateLocationDto) {
    const result = await this.locationService.create(createLocationDto);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.CREATED,
      message: `Location created successfully`,
      data: result,
    });
  }

  @Get()
  async findAll(@Req() req: Request) {
    const result = await this.locationService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Locations retrieved successfully`,
      meta: result.meta,
      data: result.data,
    });
  }
  @Get('suggestions')
  @Public()
  async getSuggestions(
    @Query('q') query: string,
    @Query('type') type: LocationType,
    @Query('parent_name') parentName: string,
  ) {
    const results = await this.locationService.getGroupedSuggestions({
      query,
      type,
      parentName,
    });
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Location suggestions retrieved successfully`,
      data: results,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.locationService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Location retrieved successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async update(
    @Param('id') id: string,
    @Body() updateLocationDto: UpdateLocationDto,
  ) {
    const result = await this.locationService.update(id, updateLocationDto);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Location updated successfully`,
      data: result,
    });
  }

  // @Delete(':id')
  // @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  // async remove(@Param('id') id: string) {
  //   const result = await this.locationService.remove(id);
  //   return ResponseService.formatResponse({
  //     statusCode: HttpStatus.OK,
  //     message: `Location deleted successfully`,
  //     data: result,
  //   });
  // }

  @Post('suggestions/click/:id')
  async trackSuggestionClick(@Param('id') id: string) {
    await this.locationService.incrementPopularity(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Suggestion popularity updated successfully`,
      data: { success: true },
    });
  }

  @Post('sync-search')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async syncWithSearchEngine() {
    const result = await this.locationService.seedMeilisearch();
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Synced ${result.count} locations with Meilisearch`,
      data: result,
    });
  }
}
