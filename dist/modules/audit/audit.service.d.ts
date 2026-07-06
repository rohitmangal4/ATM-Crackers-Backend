import { Repository } from 'typeorm';
import { AuditLog } from '../../database/entities';
import { PaginationDto } from '../../common/dto';
export declare class AuditService {
    private readonly auditRepo;
    constructor(auditRepo: Repository<AuditLog>);
    findAll(query: PaginationDto & {
        userId?: string;
        action?: string;
        entityType?: string;
        startDate?: string;
        endDate?: string;
    }): Promise<import("../../common/dto").PaginatedResponse<AuditLog>>;
    findOne(id: string): Promise<AuditLog | null>;
    getEntityHistory(entityType: string, entityId: string): Promise<AuditLog[]>;
    log(data: {
        userId?: string;
        action: string;
        entityType: string;
        entityId?: string;
        oldValues?: Record<string, unknown>;
        newValues?: Record<string, unknown>;
        ipAddress?: string;
    }): Promise<AuditLog>;
}
