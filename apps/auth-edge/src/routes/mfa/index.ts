import { type Context, Hono } from 'hono';
import requireAuth from '@/middleware/auth';
import { servicesMiddleware } from '@/middleware/services';
import { getValidData, validate } from '@/middleware/validation';
import {
  authHeadersSchema,
  TotpActivationSchema,
  type TotpActivationSchemaType,
} from '@/schemas/auth';
import type { HonoContext } from '@/types';

const mfa = new Hono<HonoContext>();

mfa.use('*', validate({ headerSchema: authHeadersSchema }), servicesMiddleware, requireAuth);

mfa.post('/setup', async (c: Context<HonoContext>) => {
  const user = c.get('user');

  const { secret, qrCode } = await c
    .get('services')
    .totpService.generateSecret(user.email, user.sub);

  return c.get('success')(c, { qrCode, secret }, 'MFA.SETUP_SUCCESS');
});

mfa.post(
  '/activate',
  validate({ bodySchema: TotpActivationSchema }),
  async (c: Context<HonoContext>) => {
    const user = c.get('user');
    const body = getValidData<TotpActivationSchemaType>(c);

    const codes = await c.get('services').totpService.activate(body.code, user.sub);

    return c.get('success')(c, { backupCodes: codes }, 'MFA.TOTP_ENABLED');
  },
);

export default mfa;
