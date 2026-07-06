import { AuditService } from './audit.service';
import { PaginationDto } from '../../common/dto';
export declare class AuditController {
    private readonly auditService;
    constructor(auditService: AuditService);
    findAll(query: PaginationDto & {
        userId?: string;
        action?: string;
        entityType?: string;
        startDate?: string;
        endDate?: string;
    }): Promise<import("../../common/dto").PaginatedResponse<import("../../database/entities").AuditLog>>;
    findOne(id: string): Promise<import("../../database/entities").AuditLog | null>;
    getEntityHistory(entityType: string, entityId: string): Promise<import("../../database/entities").AuditLog[]>;
}
