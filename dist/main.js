"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const express = __importStar(require("express"));
const path_1 = require("path");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.use('/uploads', express.static((0, path_1.join)(__dirname, '..', 'public/uploads')));
    app.setGlobalPrefix('api/v1');
    const rawFrontendUrls = process.env.FRONTEND_URL ?? '';
    const allowedOrigins = rawFrontendUrls
        ? rawFrontendUrls
            .split(/[,|\s]+/)
            .map((url) => url.trim())
            .filter(Boolean)
        : [];
    app.enableCors({
        origin: (origin, callback) => {
            if (!origin)
                return callback(null, true);
            if (allowedOrigins.length === 0 || allowedOrigins.includes('*')) {
                return callback(null, true);
            }
            const isAllowed = allowedOrigins.some((allowed) => {
                if (allowed === origin)
                    return true;
                if (allowed.startsWith('*.') || allowed.startsWith('https://*.')) {
                    const domainPattern = allowed.replace(/^https?:\/\/\*\./, '').replace(/^\*\./, '');
                    if (origin.endsWith(domainPattern))
                        return true;
                }
                try {
                    const originHost = new URL(origin).hostname;
                    const allowedHost = allowed.startsWith('http') ? new URL(allowed).hostname : allowed;
                    if (originHost === allowedHost)
                        return true;
                }
                catch {
                    if (origin.includes(allowed))
                        return true;
                }
                return false;
            });
            if (isAllowed) {
                return callback(null, true);
            }
            return callback(new Error(`CORS blocked: Origin ${origin} is not allowed by FRONTEND_URL env`));
        },
        credentials: true,
        methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Accept', 'Authorization', 'X-Requested-With'],
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    const config = new swagger_1.DocumentBuilder()
        .setTitle('ATM Crackers API')
        .setDescription('REST API for ATM Crackers — E-Commerce, POS Billing, Inventory & Analytics Platform')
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
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api/docs', app, document);
    const port = process.env.API_PORT ?? 3001;
    await app.listen(port);
    console.log(`🚀 ATM Crackers API running on http://localhost:${port}`);
    console.log(`📚 Swagger docs available at http://localhost:${port}/api/docs`);
}
bootstrap();
//# sourceMappingURL=main.js.map