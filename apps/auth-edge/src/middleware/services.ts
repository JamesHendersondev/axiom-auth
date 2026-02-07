import type { Context, Next } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import { createServices } from '@/lib/services';
import type { HonoContext } from '@/types';

export const servicesMiddleware = async (c: Context<HonoContext>, next: Next) => {
  const tenantId = c.get('tenantId');

  const connections = getConnectionsFromEnv(c);
  const services = createServices(connections, {
    authPepper: c.env.AUTH_PEPPER,
    tenantId,
  });

  c.set('services', services);
  next();
};
