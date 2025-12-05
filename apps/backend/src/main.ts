import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ConfigService } from '@nestjs/config';
import { AllConfigType } from './config/config.type.js';
import { AppConfig } from './config/app-config.type.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { VersioningType, RequestMethod } from '@nestjs/common';
import cookieParser from 'cookie-parser';


async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService<AllConfigType>);

  // CORS configurable via env
  const corsOriginsRaw = process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:5010';
  const corsOrigins = corsOriginsRaw.split(',').map((s) => s.trim()).filter(Boolean);
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
  });

  app.enableVersioning({
    type: VersioningType.URI,
  });

  // Global prefix /api for all routes
  app.setGlobalPrefix('api');

  // Cookies (JWT HttpOnly)
  app.use(cookieParser());

  // OpenAPI with @nestjs/swagger
  const config = new DocumentBuilder()
    .setTitle('Tech Docs Turbo API')
    .setDescription('API documentation for Tech Docs Turbo backend')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  // Serve the OpenAPI JSON at a predictable path
  app.getHttpAdapter().getInstance().get('/api/spec.json', (req, res) => {
    res.json(document);
  });

  const port =
    configService.getOrThrow<AppConfig>('app', { infer: true }).port ?? 5010;

  await app.listen(port);

  console.log(`🚀 Backend running: http://localhost:${port}`);
  console.log(`📚 API docs: http://localhost:${port}/api-docs`);
  console.log(`📄 OpenAPI: http://localhost:${port}/api/spec.json`);
}

bootstrap();
