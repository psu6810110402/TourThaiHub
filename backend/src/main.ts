import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Logger, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dns from 'node:dns';

// Force Node.js to prioritize IPv4 (127.0.0.1) over IPv6 (::1) for 'localhost'
dns.setDefaultResultOrder('ipv4first');

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
  });

  // ── S11: Security Headers (Helmet) ──
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'blob:', '*.amazonaws.com', 'localhost:4566', 'images.unsplash.com', 'plus.unsplash.com'],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      crossOriginEmbedderPolicy: false, // Allow image loading from S3
    }),
  );

  // ── CORS Configuration ──
  app.enableCors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : 'http://localhost:3010',
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Authorization', 'X-Requested-With', 'X-Idempotency-Key'],
    exposedHeaders: ['Set-Cookie'],
  });

  // ── Cookie Parser ──
  app.use(cookieParser());

  // ── Global Validation Pipe ──
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  // ── Global prefix ──
  app.setGlobalPrefix('api');

  // ── Swagger (only in development) ──
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('TourThaiHub API')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
    logger.log('Swagger docs available at /api/docs');
  }

  // ── Graceful Shutdown ──
  app.enableShutdownHooks();

  const port = process.env.PORT || 8000;
  await app.listen(port);
  logger.log(`🚀 TourThaiHub API running on port ${port}`);
  logger.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}`);
}
bootstrap();
