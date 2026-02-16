import { type Context, Hono } from 'hono';
import { getValidData, getValidHeaders, validate } from '@/middleware/validation';
import {
  AuthHeadersSchema,
  type AuthHeadersType,
  RegisterSchema,
  type RegisterType,
} from '@/schemas/auth';
import type { HonoContext } from '@/types';

const registerRoute = new Hono<HonoContext>();

registerRoute.post(
  '/',
  validate({ bodySchema: RegisterSchema, headerSchema: AuthHeadersSchema }),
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
