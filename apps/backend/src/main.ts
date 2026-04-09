import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import rateLimit from 'express-rate-limit';
import { AppModule } from './app.module';
import { DatabaseService } from './database/database.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const databaseService = app.get(DatabaseService);
  const port = configService.get<number>('PORT') ?? 4000;
  const corsOrigin = configService.get<string>('CORS_ORIGIN') ?? 'http://localhost:3000';

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.use(
    '/api/auth/login',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 20,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );
  app.enableCors({
    origin:
      configService.get<string>('NODE_ENV') === 'production'
        ? configService.get<string>('FRONTEND_URL')
        : corsOrigin.split(',').map((entry) => entry.trim()),
    credentials: true,
  });

  await databaseService.enableShutdownHooks(app);
  await app.listen(port);
}

bootstrap();
