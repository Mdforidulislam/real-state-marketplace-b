import { Global, Module } from '@nestjs/common';
import { MeilisearchService } from './meilisearch.service';
import { ConfigService } from '@/config/config.service';
import { ConfigModule } from '@/config/config.module';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: MeilisearchService,
      useFactory: (configService: ConfigService) => {
        return new MeilisearchService(
          configService.get('MEILISEARCH_HOST'),
          configService.get('MEILISEARCH_API_KEY'),
          configService.get('MEILISEARCH_INDEX_NAME'),
        );
      },
      inject: [ConfigService],
    },
  ],
  exports: [MeilisearchService],
})
export class SearchModule {}
