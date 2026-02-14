import { ApiError } from '@axiom/utils';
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
    const { tokenService, authService, cookieService, clientService } = c.get('services');

    const payload = await tokenService.verifyToken(body.mfaToken);

    if (payload.scope !== 'mfa_pending') {
      throw new ApiError('AUTH.INVALID_SESSION');
    }

    const userId = payload.sub;
    const { ip, userAgent } = clientService.getClientInfo(c);

    const result = await authService.verifyMfaLogin(userId, body.code, ip, userAgent);

    if (result.status !== 'SUCCESS') {
      throw new ApiError('MFA.VERIFICATION_FAILED');
    }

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
