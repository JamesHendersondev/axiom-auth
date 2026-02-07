import { ApiError } from '@axiom/utils';
import { type Context, Hono } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import { createServices } from '@/lib/services';
import { validate } from '@/middleware/validation';
import { authHeadersSchema, RegisterSchema, type RegisterType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const registerRoute = new Hono<HonoContext>();

registerRoute.post(
  '/register',
  validate({ bodySchema: RegisterSchema, headerSchema: authHeadersSchema }),
  async (c: Context<HonoContext>) => {
    const tenantId = c.req.header('X-Tenant-Id');

    if (!tenantId) {
      throw new ApiError('Missing Tenet ID', 400);
    }

    const connections = getConnectionsFromEnv(c);
    const services = createServices(connections, {
      authPepper: c.env.AUTH_PEPPER,
      tenantId,
    });

    const validatedData = c.get('validData') as RegisterType;

    const user = await services.authService.register({
      ...validatedData,
      tenantId: tenantId,
    });

    return c.json(user, 201);
  },
);

export default registerRoute;
