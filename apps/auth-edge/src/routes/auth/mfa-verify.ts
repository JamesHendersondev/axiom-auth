import { type Context, Hono } from 'hono';
import { getValidData, validate } from '@/middleware/validation';
import { MfaVerifySchema, type MfaVerifySchemaType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const mfaVerifyRoute = new Hono<HonoContext>();

mfaVerifyRoute.post(
  '/',
  validate({ bodySchema: MfaVerifySchema }),
  async (c: Context<HonoContext>) => {
    const body = getValidData<MfaVerifySchemaType>(c);
    const { authService, cookieService, clientService } = c.get('services');

    const { ip, userAgent } = clientService.getClientInfo(c);

    const result = await authService.verifyMfaLogin(body.mfaToken, body.code, ip, userAgent);

    cookieService.setSessionCookie(c, result.refreshToken, result.session.expiresAt);

    return c.get('success')(
      c,
      {
        user: result.user,
        accessToken: result.accessToken,
      },
      'AUTH.LOGIN_SUCCESS',
    );
  },
);

export default mfaVerifyRoute;
