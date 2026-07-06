import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { AuditService } from '../../modules/audit/audit.service';
import { DataSource } from 'typeorm';
export declare class AuditInterceptor implements NestInterceptor {
    private readonly auditService;
    private readonly dataSource;
    constructor(auditService: AuditService, dataSource: DataSource);
    intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>>;
    private parseRoute;
    private fetchEntity;
    private fetchSettings;
}
