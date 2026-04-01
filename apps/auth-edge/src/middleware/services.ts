import type { Context, Next } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import { createServices } from '@/lib/services';
import type { AuthHeadersType } from '@/schemas/auth';
import type { HonoContext } from '@/types';
import { getValidHeaders } from './validation';

export const servicesMiddleware = async (c: Context<HonoContext>, next: Next) => {
  if (c.get('services')) {
    return await next();
  }

  const headers = getValidHeaders<AuthHeadersType>(c);
  const tenantId = headers['x-tenant-id'];
  const connections = getConnectionsFromEnv(c);

  const services = createServices(connections, {
    authPepper: c.env.AUTH_PEPPER,
    tenantId,
    redisPrefix: c.env.REDIS_PREFIX,
  });

  c.set('services', services);
  return await next();
};
