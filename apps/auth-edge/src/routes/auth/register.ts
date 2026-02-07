import { ApiError } from '@axiom/utils';
import { type Context, Hono } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import { createServices } from '@/lib/services';
import { validate } from '@/middleware/validation';
import { authHeadersSchema, LoginSchema, type LoginType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const loginRoute = new Hono<HonoContext>();

loginRoute.post(
  '/login',
  validate({ bodySchema: LoginSchema, headerSchema: authHeadersSchema }),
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

    const validatedData = c.get('validData') as LoginType;

    const result = await services.authService.login({
      ...validatedData,
      tenantId: tenantId,
    });

    return c.json(
      {
        user: result.user,
        accessToken: result.accessToken,
      },
      200,
    );
  },
);

export default loginRoute;
