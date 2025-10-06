import { AppModule } from '@/app/app.module';
import { ValidationPipe } from '@nestjs/common';

import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import { FilteredLogger } from './utils/logger';
import { MeilisearchService } from './modules/search/meilisearch.service';
import * as session from 'express-session';
import * as passport from 'passport';
import { ConfigService } from './config/config.service';
async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: new FilteredLogger('bovila', {
      logLevels: ['log', 'warn', 'error', 'debug', 'verbose'],
      ignorePatterns: [
        'InstanceLoader',
        'WebSocketsController',
        'RouterExplorer',
        'RoutesResolver',
      ],
    }),
    rawBody: true,
  });

  app.use(
    session({
      secret: process.env.SESSION_SECRET!,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        // secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 3600_000,
      },
    }),
  );
  app.use(passport.initialize());
  app.use(passport.session());

  // Get Meilisearch service
  const meilisearchService = app.get(MeilisearchService);

  app.enableCors({
    origin: [
      'https://bajramasllani-frontend.vercel.app',
      'http://localhost:3000',
      'https://bajramasllani-client.vercel.app',
      'https://bajramasllani-client-kappa.vercel.app',
      '*',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Access-Control-Allow-Origin',
    ],
  });

  app.setGlobalPrefix('api/v1');

  // validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      disableErrorMessages: false,
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  app.use(cookieParser());

  const configService = app.get(ConfigService);
  const port = configService.get('PORT') || 5000;

  const config = new DocumentBuilder()
    .setTitle('bovila')
    .setDescription('The bovila API description')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  // fs.writeFileSync('./swagger-spec.json', JSON.stringify(document));

  // 🌐 Server Starting
  console.log('🌐 Starting Bovila API Server...');
  console.log('📦 Loading modules...');

  // Verify Meilisearch is running
  try {
    await meilisearchService.healthCheck();
    console.log('✅ ✅ Meilisearch is connected and ready 🚀');
    console.log('🔍 Search Engine: Meilisearch (Fast typo-tolerant search)');
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    console.error('❌ ❌ Critical: Meilisearch server is not running ⚠️');
    console.error('🔍 Please start Meilisearch with:');
    console.error('   Or check your MEILISEARCH_API_KEY in .env');
    process.exit(1);
  }

  // 🛜 CORS Configuration
  console.log('🛡️  CORS: Enabled for frontend origins');

  // 📚 API Documentation
  console.log('📚 Swagger: Available at /api');

  // 🚀 Final Startup
  await app.listen(port);
  console.log(`\n🚀 Server launched successfully!`);
  console.log(`🔗 Application is running on: ${await app.getUrl()}`);
  console.log(`📦 API Prefix: /api/v1`);
  console.log(`📄 Docs: ${await app.getUrl()}/api\n`);

  // // 💡 Quick Tips
  // console.log('💡 Tips:');
  // console.log('   • Meilisearch provides instant location suggestions');
  // console.log('   • Use POST /locations/suggestions?q=sod for auto-complete');
  // console.log('   • Swagger docs include all endpoints with examples\n');
}

bootstrap();
