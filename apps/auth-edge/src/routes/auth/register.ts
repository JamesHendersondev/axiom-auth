import { type Context, Hono } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import { createServices } from '@/lib/services';
import { getValidData, getValidHeaders, validate } from '@/middleware/validation';
import {
  type AuthHeadersType,
  authHeadersSchema,
  type RegisterType,
  registerSchema,
} from '@/schemas/auth';
import type { HonoContext } from '@/types';

const registerRoute = new Hono<HonoContext>();

registerRoute.post(
  '/register',
  validate({ bodySchema: registerSchema, headerSchema: authHeadersSchema }),
  async (c: Context<HonoContext>) => {
    const body = getValidData<RegisterType>(c);
    const headers = getValidHeaders<AuthHeadersType>(c);

    const tenantId = headers['x-tenant-id'];

    const connections = getConnectionsFromEnv(c);
    const services = createServices(connections, {
      authPepper: c.env.AUTH_PEPPER,
      tenantId,
    });

    const user = await services.authService.register({
      ...body,
      tenantId: tenantId,
    });

    return c.json(user, 201);
  },
);

export default registerRoute;
