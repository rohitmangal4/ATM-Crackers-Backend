import { SetMetadata } from '@nestjs/common';

/**
 * Decorator to restrict an endpoint to specific roles.
 *
 * @example
 * @Roles('ADMIN', 'STAFF')
 * @Get('orders')
 * findAll() { ... }
 */
export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
