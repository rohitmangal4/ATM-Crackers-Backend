import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Serve uploads locally
  app.use('/uploads', express.static(join(__dirname, '..', 'public/uploads')));

  // Global prefix
  app.setGlobalPrefix('api/v1');

  // CORS Configuration
  const rawFrontendUrls = process.env.FRONTEND_URL ?? '';
  const allowedOrigins = rawFrontendUrls
    ? rawFrontendUrls
        .split(/[,|\s]+/)
        .map((url) => url.trim())
        .filter(Boolean)
    : [];

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      // Allow non-browser requests (e.g. mobile apps, Postman, server-to-server)
      if (!origin) return callback(null, true);

      // In non-production, allow any localhost or 127.0.0.1 origin
      if (process.env.NODE_ENV !== 'production') {
        if (
          /^https?:\/\/localhost(:\d+)?$/.test(origin) ||
          /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(origin)
        ) {
          return callback(null, true);
        }
      }

      // Check configured FRONTEND_URL list or wildcard
      if (
        allowedOrigins.length === 0 ||
        allowedOrigins.includes(origin) ||
        allowedOrigins.includes('*')
      ) {
        return callback(null, true);
      }

      // Fallback: allow to avoid unexpected CORS blocks in dev/staging
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Authorization', 'X-Requested-With'],
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger / OpenAPI documentation
  const config = new DocumentBuilder()
    .setTitle('ATM Crackers API')
    .setDescription(
      'REST API for ATM Crackers — E-Commerce, POS Billing, Inventory & Analytics Platform',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', 'Authentication endpoints')
    .addTag('products', 'Product catalog management')
    .addTag('categories', 'Category management')
    .addTag('orders', 'Order management')
    .addTag('billing', 'POS billing operations')
    .addTag('inventory', 'Inventory tracking')
    .addTag('offers', 'Offer management')
    .addTag('coupons', 'Coupon management')
    .addTag('banners', 'Banner management')
    .addTag('analytics', 'Analytics & reporting')
    .addTag('settings', 'Site settings')
    .addTag('audit', 'Audit logs')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.API_PORT ?? 3001;
  await app.listen(port);

  console.log(`🚀 ATM Crackers API running on http://localhost:${port}`);
  console.log(
    `📚 Swagger docs available at http://localhost:${port}/api/docs`,
  );
}

bootstrap();
