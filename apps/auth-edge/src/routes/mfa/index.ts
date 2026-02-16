import { type Context, Hono } from 'hono';
import requireAuth from '@/middleware/auth';
import { servicesMiddleware } from '@/middleware/services';
import { getValidData, validate } from '@/middleware/validation';
import { AuthHeadersSchema, MfaSetupSchema, type MfaSetupSchemaType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const mfa = new Hono<HonoContext>();

mfa.use('*', validate({ headerSchema: AuthHeadersSchema }), servicesMiddleware, requireAuth);

mfa.post('/setup', async (c: Context<HonoContext>) => {
  const user = c.get('user');

  const { secret, qrCode } = await c
    .get('services')
    .mfaService.generateSecret(user.email, user.sub);

  return c.get('success')(c, { qrCode, secret }, 'MFA.SETUP_SUCCESS');
});

mfa.post('/activate', validate({ bodySchema: MfaSetupSchema }), async (c: Context<HonoContext>) => {
  const user = c.get('user');
  const body = getValidData<MfaSetupSchemaType>(c);

  const codes = await c.get('services').mfaService.activate(body.code, user.sub);

  return c.get('success')(c, { backupCodes: codes }, 'MFA.TOTP_ENABLED');
});

export default mfa;
