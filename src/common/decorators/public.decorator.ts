import { SetMetadata } from '@nestjs/common';

/**
 * Decorator to mark an endpoint as publicly accessible.
 * Bypasses the JWT auth guard when applied.
 *
 * @example
 * @Public()
 * @Get('products')
 * findAll() { ... }
 */
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
