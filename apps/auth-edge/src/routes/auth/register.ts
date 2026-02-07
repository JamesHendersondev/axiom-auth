import { type Context, Hono } from 'hono';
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

    const authService = c.get('services').authService;

    const user = await authService.register({
      ...body,
      tenantId: tenantId,
    });

    return c.get('success')(c, user, {
      code: 'USER_REGISTERED',
      message: 'User registered successfully',
      status: 201,
    });
  },
);

export default registerRoute;
