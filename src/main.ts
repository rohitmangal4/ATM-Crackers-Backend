import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use('/uploads', express.static(join(__dirname, '..', 'public/uploads')));

  app.setGlobalPrefix('api/v1');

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
      if (!origin) return callback(null, true);

      if (allowedOrigins.length === 0 || allowedOrigins.includes('*')) {
        return callback(null, true);
      }

      const isAllowed = allowedOrigins.some((allowed) => {
        if (allowed === origin) return true;

        if (allowed.startsWith('*.') || allowed.startsWith('https://*.')) {
          const domainPattern = allowed.replace(/^https?:\/\/\*\./, '').replace(/^\*\./, '');
          if (origin.endsWith(domainPattern)) return true;
        }

        try {
          const originHost = new URL(origin).hostname;
          const allowedHost = allowed.startsWith('http') ? new URL(allowed).hostname : allowed;
          if (originHost === allowedHost) return true;
        } catch {
          if (origin.includes(allowed)) return true;
        }
        return false;
      });

      if (isAllowed) {
        return callback(null, true);
      }

      return callback(
        new Error(`CORS blocked: Origin ${origin} is not allowed by FRONTEND_URL env`),
      );
    },
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Authorization', 'X-Requested-With'],
  });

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
