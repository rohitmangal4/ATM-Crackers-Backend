import { User } from './user.entity';
export declare class Notification {
    id: string;
    userId: string;
    user: User;
    title: string;
    message: string;
    isRead: boolean;
    type: string;
    createdAt: Date;
}
export declare class AuditLog {
    id: string;
    userId: string | null;
    user: User | null;
    action: string;
    entityType: string;
    entityId: string | null;
    oldValues: Record<string, unknown> | null;
    newValues: Record<string, unknown> | null;
    ipAddress: string | null;
    createdAt: Date;
}
export declare class SiteSetting {
    id: string;
    key: string;
    value: unknown;
    updatedBy: string | null;
    updater: User | null;
    updatedAt: Date;
}
