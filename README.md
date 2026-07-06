# ATM Crackers — API Backend

NestJS REST API serving both the customer e-commerce site and admin operations including POS billing.

## Running Locally

```bash
npm run dev
# → http://localhost:3001
# → Swagger: http://localhost:3001/api/docs
```

## API Prefix

All endpoints are prefixed with `/api/v1/`.

## Architecture

### Module Pattern

Every feature module follows: **Controller → Service → Repository**

```
src/modules/<feature>/
├── <feature>.controller.ts    → HTTP handlers, Swagger decorators
├── <feature>.service.ts       → Business logic
├── <feature>.module.ts        → NestJS module definition
├── dto/                       → Request/response DTOs
└── entities/                  → TypeORM entities
```

### Cross-Cutting Concerns (`src/common/`)

| Concern          | File                              | Description                              |
|-----------------|-----------------------------------|------------------------------------------|
| Auth Guard      | `guards/jwt-auth.guard.ts`       | JWT authentication (Phase 2)             |
| RBAC Guard      | `guards/roles.guard.ts`          | Role-based access control (Phase 2)      |
| Public          | `decorators/public.decorator.ts` | Mark endpoints as public                 |
| Roles           | `decorators/roles.decorator.ts`  | Restrict to specific roles               |
| Exception Filter| `filters/http-exception.filter.ts`| Consistent error response shape         |
| Pagination      | `dto/pagination.dto.ts`          | Shared pagination query + response       |
| Audit Interceptor| `interceptors/audit.interceptor.ts` | Log admin mutations (Phase 10)       |

### Modules (by phase)

| Phase | Module          | Status    |
|-------|----------------|-----------|
| 0     | AppModule       | ✅ Done   |
| 1     | DatabaseModule  | Pending   |
| 2     | AuthModule      | Pending   |
| 2     | UsersModule     | Pending   |
| 2     | RolesModule     | Pending   |
| 3     | ProductsModule  | Pending   |
| 3     | CategoriesModule| Pending   |
| 6     | BillingModule   | Pending   |
| 7     | InventoryModule | Pending   |
| 8     | OffersModule    | Pending   |
| 8     | CouponsModule   | Pending   |
| 8     | BannerModule    | Pending   |
| 9     | AnalyticsModule | Pending   |
| 10    | SettingsModule  | Pending   |
| 10    | AuditModule     | Pending   |

## Environment Variables

See `../../.env.example` for the full list.

Key variables:
- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — JWT signing secret (min 32 chars)
- `API_PORT` — Server port (default: 3001)
- `FRONTEND_URL` — CORS origin (default: http://localhost:3000)
