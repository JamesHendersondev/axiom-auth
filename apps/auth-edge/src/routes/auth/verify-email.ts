import { type Context, Hono } from 'hono';
import { getValidData, validate } from '@/middleware/validation';
import { VerifyEmailSchema, type VerifyEmailType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const verifyEmailRoute = new Hono<HonoContext>();

verifyEmailRoute.post(
  '/',
  validate({ bodySchema: VerifyEmailSchema }),
  async (c: Context<HonoContext>) => {
    const { token } = getValidData<VerifyEmailType>(c);
    const { authService } = c.get('services');

    await authService.verifyEmail(token);

    return c.get('success')(c, {}, 'SYSTEM.SUCCESS');
  },
);

export default verifyEmailRoute;
