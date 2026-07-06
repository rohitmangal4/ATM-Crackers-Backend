import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../../database/entities';
import { PaginationDto, buildPaginatedResponse } from '../../common/dto';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepo: Repository<AuditLog>,
  ) {}

  async findAll(
    query: PaginationDto & {
      userId?: string;
      action?: string;
      entityType?: string;
      startDate?: string;
      endDate?: string;
    },
  ) {
    const { page, limit, sortOrder, userId, action, entityType, startDate, endDate } = query;

    const qb = this.auditRepo
      .createQueryBuilder('audit')
      .leftJoinAndSelect('audit.user', 'user');

    if (userId) qb.andWhere('audit.user_id = :userId', { userId });
    if (action) qb.andWhere('audit.action = :action', { action });
    if (entityType) qb.andWhere('audit.entity_type = :entityType', { entityType });
    if (startDate) qb.andWhere('audit.created_at >= :startDate', { startDate });
    if (endDate) qb.andWhere('audit.created_at <= :endDate', { endDate });

    qb.orderBy('audit.created_at', sortOrder || 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return buildPaginatedResponse(data, total, page, limit);
  }

  async findOne(id: string) {
    return this.auditRepo.findOne({
      where: { id },
      relations: { user: true },
    });
  }

  async getEntityHistory(entityType: string, entityId: string) {
    return this.auditRepo.find({
      where: { entityType, entityId },
      relations: { user: true },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Create an audit log entry (called by services/interceptors)
   */
  async log(data: {
    userId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    oldValues?: Record<string, unknown>;
    newValues?: Record<string, unknown>;
    ipAddress?: string;
  }) {
    const entry = this.auditRepo.create({
      userId: data.userId || null,
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId || null,
      oldValues: data.oldValues || null,
      newValues: data.newValues || null,
      ipAddress: data.ipAddress || null,
    });
    return this.auditRepo.save(entry);
  }
}
