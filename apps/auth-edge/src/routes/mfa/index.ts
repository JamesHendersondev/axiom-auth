import { type Context, Hono } from 'hono';
import requireAuth from '@/middleware/auth';
import { servicesMiddleware } from '@/middleware/services';
import { validate } from '@/middleware/validation';
import { authHeadersSchema } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const mfa = new Hono<HonoContext>();

mfa.use('*', validate({ headerSchema: authHeadersSchema }), servicesMiddleware, requireAuth);

mfa.post('/', async (c: Context<HonoContext>) => {
  const user = c.get('user');

  const { secret, qrCode } = await c
    .get('services')
    .totpService.generateSecret(user.email, user.sub);

  return c.get('success')(c, { qrCode, secret }, 'AUTH.MFA_SETUP_SUCCESS');
});

export default mfa;
