import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditService } from '../../modules/audit/audit.service';
import { DataSource } from 'typeorm';
import {
  Product,
  Category,
  Order,
  Coupon,
  Offer,
  Banner,
  SiteSetting,
  User,
} from '../../database/entities';

const EntityClassMap: Record<string, any> = {
  PRODUCT: Product,
  CATEGORY: Category,
  ORDER: Order,
  COUPON: Coupon,
  OFFER: Offer,
  BANNER: Banner,
  SETTING: SiteSetting,
  USER: User,
};

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly auditService: AuditService,
    private readonly dataSource: DataSource,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const { method, url, user, ip } = request;

    // Only audit mutations (POST, PUT, PATCH, DELETE)
    const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
    if (!isMutation) {
      return next.handle();
    }

    // Determine entity type and action
    const { entityType, entityId, action } = this.parseRoute(method, url, request);
    if (!entityType || !action) {
      return next.handle();
    }

    const userId = user?.sub || user?.id; // JwtAuthGuard sets user.sub, local auth sets user.id

    // Fetch old values for updates/deletes
    let oldValues: any = null;
    if (['UPDATE', 'DELETE', 'STATUS_CHANGE'].includes(action) && entityId) {
      try {
        oldValues = await this.fetchEntity(entityType, entityId);
      } catch (err) {
        // Ignore errors in fetching old values to not disrupt normal flow
      }
    } else if (action === 'UPDATE' && entityType === 'SETTING') {
      // For bulk settings update, retrieve all current settings
      try {
        oldValues = await this.fetchSettings();
      } catch (err) {}
    }

    return next.handle().pipe(
      tap(async (responseBody) => {
        try {
          let resolvedEntityId = entityId;
          const newValues = responseBody;

          // If it was a CREATE action and response body has an id, use it as entityId
          if (action === 'CREATE' && responseBody && responseBody.id) {
            resolvedEntityId = responseBody.id;
          }

          // If entity type is SETTING and bulk update, we don't have a single entityId
          await this.auditService.log({
            userId: userId || undefined,
            action,
            entityType,
            entityId: resolvedEntityId || undefined,
            oldValues: oldValues || undefined,
            newValues: newValues || undefined,
            ipAddress: ip || request.headers['x-forwarded-for'] || undefined,
          });
        } catch (err) {
          // Prevent log errors from breaking the actual request execution
          console.error('Audit logging failed:', err);
        }
      }),
    );
  }

  private parseRoute(method: string, url: string, request: any) {
    const cleanUrl = url.split('?')[0];
    const parts = cleanUrl.split('/').filter(Boolean); // e.g. ["api", "products", "uuid"] or ["products", "uuid"]
    
    // Support prefix if URL has api (e.g. /api/products)
    if (parts[0] === 'api') {
      parts.shift();
    }

    if (parts.length === 0) return { entityType: null, entityId: null, action: null };

    const firstSegment = parts[0].toLowerCase();
    let entityType: string | null = null;
    let entityId: string | null = null;
    let action: string | null = null;

    // Map path to entity type
    if (firstSegment === 'products') entityType = 'PRODUCT';
    else if (firstSegment === 'categories') entityType = 'CATEGORY';
    else if (firstSegment === 'orders') entityType = 'ORDER';
    else if (firstSegment === 'coupons') entityType = 'COUPON';
    else if (firstSegment === 'offers') entityType = 'OFFER';
    else if (firstSegment === 'banners') entityType = 'BANNER';
    else if (firstSegment === 'settings') entityType = 'SETTING';
    else if (firstSegment === 'users') entityType = 'USER';
    else if (firstSegment === 'billing' && parts[1] === 'complete-sale') {
      entityType = 'ORDER';
      action = 'CREATE';
    }

    // Determine action
    if (!action) {
      if (method === 'POST') action = 'CREATE';
      else if (method === 'PUT' || method === 'PATCH') {
        if (cleanUrl.includes('/status')) {
          action = 'STATUS_CHANGE';
        } else {
          action = 'UPDATE';
        }
      }
      else if (method === 'DELETE') action = 'DELETE';
    }

    // Extract entity ID
    if (entityType && parts.length > 1) {
      const potentialId = parts[1];
      if (potentialId && potentialId !== 'complete-sale' && potentialId !== 'reorder' && potentialId !== 'adjust') {
        entityId = potentialId;
      }
    }

    return { entityType, entityId, action };
  }

  private async fetchEntity(entityType: string, entityId: string) {
    const entityClass = EntityClassMap[entityType];
    if (!entityClass) return null;

    const repo = this.dataSource.getRepository(entityClass);
    return repo.findOneBy({ id: entityId });
  }

  private async fetchSettings() {
    const repo = this.dataSource.getRepository(SiteSetting);
    const settings = await repo.find();
    const map: Record<string, any> = {};
    for (const s of settings) {
      map[s.key] = s.value;
    }
    return map;
  }
}
