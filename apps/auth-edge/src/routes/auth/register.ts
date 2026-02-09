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
  '/',
  validate({ bodySchema: registerSchema, headerSchema: authHeadersSchema }),
  async (c: Context<HonoContext>) => {
    const body = getValidData<RegisterType>(c);
    const headers = getValidHeaders<AuthHeadersType>(c);
    const user = await c
      .get('services')
      .authService.register({ ...body, tenantId: headers['x-tenant-id'] });
    return c.get('success')(c, user, 'AUTH.REGISTER_SUCCESS');
  },
);

export default registerRoute;
