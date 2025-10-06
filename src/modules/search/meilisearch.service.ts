import { HttpStatus, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Index, MeiliSearch } from 'meilisearch';
import { LocationDocument } from './search.interface';
import { ApiError } from '@/utils/api_error';
import { LocationType } from '@prisma/client';

@Injectable()
export class MeilisearchService implements OnModuleInit {
  private client: MeiliSearch;
  private index: Index<LocationDocument>;
  private logger = new Logger(MeiliSearch.name);
  constructor(
    private readonly host: string,
    private readonly apiKey: string,
    private readonly indexName: string,
  ) {
    this.client = new MeiliSearch({
      host: this.host,
      apiKey: this.apiKey,
    });
    this.index = this.client.index<LocationDocument>(this.indexName);
  }

  async onModuleInit() {
    // await this.index.deleteAllDocuments();
    await this.setupIndex();
  }

  private generateMeilisearchId(name: string, type: string): string {
    return `${name}_${type}`
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_]/g, '');
  }

  /**
   * Escape values for safe use in Meilisearch filters
   * Prevents issues with spaces, quotes, and special characters
   */
  private escapeFilterValue(value: string): string {
    // Meilisearch requires single quotes to be escaped with backslash
    return value.replace(/'/g, "\\'");
  }

  private async setupIndex() {
    try {
      // await this.client.deleteIndex(this.indexName);
      // console.log(`✅ Deleted existing index: ${this.indexName}`);
    } catch (e) {
      console.log(
        '📭 No existing index to delete, creating new one...',
        e.message,
      );
    }

    await this.client.createIndex(this.indexName, {
      primaryKey: 'meilisearchId',
    });

    await this.index.updateSettings({
      rankingRules: ['typo', 'words', 'proximity', 'attribute', 'exactness'],
      searchableAttributes: ['searchableText'],
      displayedAttributes: [
        'id',
        'name',
        'type',
        'popularity',
        'parentName',
        'meilisearchId',
      ],
      filterableAttributes: ['type', 'popularity', 'parentName'], // ✅ ADDED PARENTNAME
      sortableAttributes: ['popularity'],
      typoTolerance: {
        enabled: true,
        minWordSizeForTypos: {
          oneTypo: 3,
          twoTypos: 6,
        },
      },
      stopWords: ['och', 'på', 'i', 'för', 'med', 'som', 'är', 'var', 'varför'],
      dictionary: [
        'sveavägen',
        'telefonplan',
        'spånga',
        'tensta',
        'östermalm',
        'södermalm',
        'kungsholmen',
      ],
    });

    console.log(
      `✅ Index '${this.indexName}' ready with primaryKey: 'meilisearchId'`,
    );
  }

  async indexLocation(location: LocationDocument) {
    const updatedLocation: LocationDocument = {
      ...location,
      meilisearchId: this.generateMeilisearchId(location.name, location.type),
    };
    await this.index.updateDocuments([updatedLocation]); // ✅ safer upsert
  }

  async indexLocations(locations: LocationDocument[]) {
    const locationsWithPk = locations.map((loc) => ({
      ...loc,
      meilisearchId: this.generateMeilisearchId(loc.name, loc.type),
    }));
    this.logger.log('🫎🫎meilisearch seeding starting...✅✅');
    await this.index.updateDocuments(locationsWithPk);
    this.logger.log('🫎🫎meilisearch seeding end...✅✅');
  }

  async search(query: string, options?: { limit?: number; filter?: string }) {
    return await this.index.search<LocationDocument>(query, {
      limit: options?.limit || 10,
      filter: options?.filter,
      attributesToRetrieve: ['id', 'name', 'type', 'popularity', 'parentName'],
    });
  }

  /**
   * Get all locations that have the specified parent
   * @param parentName Name of the parent location (e.g., "Stockholm")
   * @param type Optional location type to filter (e.g., LocationType.MUNICIPALITY)
   */
  async getLocationsByParent(
    parentName: string,
    type?: LocationType,
  ): Promise<LocationDocument[]> {
    let filter = `parentName = '${this.escapeFilterValue(parentName)}'`;
    if (type) {
      filter += ` AND type = '${type}'`;
    }

    const results = await this.index.search<LocationDocument>('', {
      filter,
      limit: 1000, // Adjust as needed
      attributesToRetrieve: ['id', 'name', 'type', 'popularity', 'parentName'],
    });

    return results.hits;
  }

  async getSuggestionsGroupedByType({
    query,
    type,
    parentName, // ← NEW parameter
  }: {
    query: string;
    type?: LocationType;
    parentName?: string; // ← NEW parameter
  }) {
    const types = ['AREA', 'PROVINCE', 'MUNICIPALITY'] as const;
    const results: Record<string, LocationDocument[]> = {};

    // Build filter with optional parent constraint
    const buildFilter = (t: string) => {
      let filter = `type = '${t}'`;
      if (parentName) {
        filter += ` AND parentName = '${this.escapeFilterValue(parentName)}'`;
      }
      return filter;
    };

    if (type) {
      const res = await this.search(query, {
        limit: 5,
        filter: buildFilter(type),
      });
      results[type] = res.hits;
    } else {
      for (const t of types) {
        const res = await this.search(query, {
          limit: 5,
          filter: buildFilter(t),
        });
        results[t] = res.hits;
      }
    }

    return { query, results };
  }

  async incrementPopularity(
    locationId: string,
    name: string,
    type: LocationType,
  ) {
    const meilisearchId = this.generateMeilisearchId(name, type);

    try {
      const record =
        await this.index.getDocument<LocationDocument>(meilisearchId);
      await this.index.updateDocuments([
        {
          meilisearchId,
          id: locationId,
          popularity: (record.popularity || 0) + 1,
        },
      ]);
    } catch (e) {
      console.error(`Failed to update popularity for ${meilisearchId}:`, e);
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.client.health();
      return true;
    } catch (error) {
      console.log(error.message);
      throw new ApiError(
        HttpStatus.INTERNAL_SERVER_ERROR,
        'Meilisearch is not running. Please start the Meilisearch server.',
      );
    }
  }
}
