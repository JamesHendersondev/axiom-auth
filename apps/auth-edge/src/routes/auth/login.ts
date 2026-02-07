import { type Context, Hono } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import { createServices } from '@/lib/services';
import { getValidData, getValidHeaders, validate } from '@/middleware/validation';
import {
  type AuthHeadersType,
  authHeadersSchema,
  LoginSchema,
  type LoginType,
} from '@/schemas/auth';
import type { HonoContext } from '@/types';

const loginRoute = new Hono<HonoContext>();

loginRoute.post(
  '/login',
  validate({ bodySchema: LoginSchema, headerSchema: authHeadersSchema }),
  async (c: Context<HonoContext>) => {
    const body = getValidData<LoginType>(c);
    const headers = getValidHeaders<AuthHeadersType>(c);

    const tenantId = headers['x-tenant-id'];

    const connections = getConnectionsFromEnv(c);
    const services = createServices(connections, {
      authPepper: c.env.AUTH_PEPPER,
      tenantId,
    });

    const result = await services.authService.login({
      ...body,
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
