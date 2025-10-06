import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { PrismaService } from '@/helper/prisma.service';
import { Request } from 'express';
import {
  locationFilterFields,
  locationInclude,
  locationNestedFilters,
  locationSearchFields,
} from './location.constant';
import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import { ApiError } from '@/utils/api_error';
import { Location, LocationType, Prisma } from '@prisma/client';
import { MeilisearchService } from '../search/meilisearch.service';
import { LocationDocument } from '../search/search.interface';
import slugify from 'slugify';

@Injectable()
export class LocationService {
  constructor(
    private prisma: PrismaService,
    private meilisearchService: MeilisearchService,
  ) {}

  async slugGenerator(name: string, parentName?: string): Promise<string> {
    const slug = parentName ? `${name}-${parentName}` : `${name}`;
    return slugify(slug, {
      lower: true,
      strict: true,
    });
  }
  async create(payload: CreateLocationDto) {
    const location = await this.prisma.$transaction(async (tx) => {
      // Fetch parent location if parentId is provided
      const parentLocation = payload.parentId
        ? await tx.location.findUnique({ where: { id: payload.parentId } })
        : null;

      // Build common data
      const locationData = {
        ...payload,
        searchableText: this.buildSearchableText(payload),
        popularity: 0,
      };

      // Determine whether to upsert (if parent exists) or create
      let data: Location;
      if (parentLocation) {
        const slug = await this.slugGenerator(
          payload.name,
          parentLocation.name,
        );
        data = await tx.location.upsert({
          where: { slug },
          create: { ...locationData, slug },
          update: { ...locationData, slug },
        });
      } else {
        const slug = await this.slugGenerator(locationData.name);
        data = await tx.location.upsert({
          where: { slug },
          create: { ...locationData, slug },
          update: { ...locationData, slug },
        });
      }

      // Sync with Meilisearch
      await this.syncWithMeilisearch(data);

      return data;
    });

    return location;
  }

  async createWithTrancsaction(
    payload: CreateLocationDto,
    TX: Prisma.TransactionClient,
  ) {
    // Fetch parent location if parentId is provided
    const parentLocation = payload.parentId
      ? await TX.location.findUnique({ where: { id: payload.parentId } })
      : null;

    // Build common data
    const locationData = {
      ...payload,
      searchableText: this.buildSearchableText(payload),
      popularity: 0,
    };

    // Determine whether to upsert (if parent exists) or create
    let data: Location;
    if (parentLocation) {
      const slug = await this.slugGenerator(payload.name, parentLocation.name);
      data = await TX.location.upsert({
        where: {
          name_parentName: {
            name: payload.name,
            parentName: parentLocation.name,
          },
        },
        create: { ...locationData, slug },
        update: { ...locationData, slug },
      });
    } else {
      const slug = await this.slugGenerator(locationData.name);
      data = await TX.location.upsert({
        where: { slug },
        create: { ...locationData, slug },
        update: { ...locationData, slug },
      });
    }

    // Sync with Meilisearch
    await this.syncWithMeilisearch(data);

    return data;
  }

  async upsert(
    tx: Prisma.TransactionClient,
    payload: CreateLocationDto,
    id: string,
  ): Promise<Location> {
    // Fetch parent if applicable
    const parentLocation = payload.parentId
      ? await tx.location.findUnique({ where: { id: payload.parentId } })
      : null;

    // Build common data
    const baseData = {
      ...payload,
      searchableText: this.buildSearchableText(payload),
      popularity: 0,
    };

    // Slug is only generated if parent does NOT exist
    const slug = parentLocation
      ? undefined
      : await this.slugGenerator(baseData.name);

    const data = await tx.location.upsert({
      where: { id },
      create: {
        ...baseData,
        id,
        ...(slug ? { slug } : {}),
      },
      update: {
        ...baseData,
        ...(slug ? { slug } : {}),
      },
    });

    // Sync with Meilisearch
    await this.syncWithMeilisearch(data);

    return data;
  }

  async findAll(req: Request) {
    const query = req.query;
    const populateFields = (query.populate as string)
      ? (query.populate as string)
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const queryBuilder = new QueryBuilderIsrafil(query, this.prisma.location);
    const result = await queryBuilder
      .filter(locationFilterFields)
      .search(locationSearchFields)
      .nestedFilter(locationNestedFilters)
      .sort()
      .paginate()
      .fields()
      .include(locationInclude)
      .rawFilter({})
      .populate(populateFields)
      .execute();

    const meta = await queryBuilder.countTotal();
    return { meta, data: result };
  }

  async findOne(id: string) {
    const isLocationExists = await this.prisma.location.findUnique({
      where: { id },
    });

    if (!isLocationExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Location not found');
    }

    return isLocationExists;
  }

  // 🔹 Handle dynamic area creation
  async handleArea(
    tx: Prisma.TransactionClient,
    areaId?: string,
    location?: { name: string },
    municipalityId?: string,
  ): Promise<string> {
    if (!municipalityId) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Municipality ID is required');
    }

    if (!location?.name) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Location name is required');
    }

    const municipality = await tx.location.findUnique({
      where: { id: municipalityId },
    });

    if (!municipality) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Municipality not found');
    }

    // Common payload
    const areaPayload = {
      parentId: municipalityId,
      name: location.name,
      parentName: municipality.name,
      type: 'AREA' as const,
    };

    if (areaId) {
      // Update (via upsert)
      const data = await this.upsert(tx, areaPayload, areaId);
      return data.id;
    }

    // Create new area
    const created = await this.createWithTrancsaction(areaPayload, tx);
    return created.id;
  }

  async update(id: string, updateLocationDto: UpdateLocationDto) {
    const isExist = await this.findOne(id);
    if (!isExist) {
      throw new ApiError(
        HttpStatus.NOT_FOUND,
        'Location not found with this id: ' + id,
      );
    }

    const updatedLocation = await this.prisma.$transaction(async (tx) => {
      const location = await tx.location.update({
        where: { id },
        data: {
          ...updateLocationDto,
          searchableText: this.buildSearchableText({
            ...isExist,
            ...updateLocationDto,
          }),
        },
      });

      // Sync with Meilisearch
      await this.syncWithMeilisearch(location);

      return location;
    });

    return updatedLocation;
  }

  async getGroupedSuggestions({
    query,
    type,
    parentName,
  }: {
    query: string;
    type: LocationType;
    parentName: string;
  }) {
    if (!query || query.length < 2) {
      return { query, results: {} };
    }

    return this.meilisearchService.getSuggestionsGroupedByType({
      query,
      type,
      parentName,
    });
  }

  async incrementPopularity(id: string) {
    // Update in database
    const location = await this.prisma.location.update({
      where: { id },
      data: { popularity: { increment: 1 } },
    });

    // Update in Meilisearch
    await this.meilisearchService.incrementPopularity(
      location.id,
      location.name,
      location.type,
    );

    return location;
  }

  async seedMeilisearch() {
    const locations = await this.prisma.location.findMany();

    const documents: LocationDocument[] = locations.map((location) => ({
      id: location.id,
      name: location.name,
      type: location.type,
      popularity: location.popularity,
      searchableText: location.searchableText,
      parentName: location.parentName,
    }));

    await this.meilisearchService.indexLocations(documents);

    return { count: documents.length };
  }

  private buildSearchableText(location: any): string {
    const parts = [
      location.name,
      location.parentLocation?.name,
      location.parentLocation?.parentLocation?.name,
      location.type,
      location.parentName,
    ].filter(Boolean);

    return parts.join(' ').toLowerCase();
  }

  private async syncWithMeilisearch(location: Location) {
    try {
      await this.meilisearchService.indexLocation({
        id: location.id,
        name: location.name,
        type: location.type,
        popularity: location.popularity,
        searchableText: location.searchableText,
        parentName: location.parentName,
      });
    } catch (error) {
      console.error('Meilisearch sync failed:', error);
    }
  }
}
