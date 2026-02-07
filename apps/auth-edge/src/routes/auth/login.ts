import { type Context, Hono } from 'hono';
import { success } from '@/lib/response';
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

    const authService = c.get('services').authService;

    const result = await authService.login({
      ...body,
      tenantId: tenantId,
    });

    return success(c, {
      user: result.user,
      accessToken: result.accessToken,
    });
  },
);

export default loginRoute;
