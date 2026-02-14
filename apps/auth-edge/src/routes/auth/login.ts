import { type Context, Hono } from 'hono';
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
  '/',
  validate({ bodySchema: LoginSchema, headerSchema: authHeadersSchema }),
  async (c: Context<HonoContext>) => {
    const body = getValidData<LoginType>(c);
    const headers = getValidHeaders<AuthHeadersType>(c);

    const { ip, userAgent } = c.get('services').clientService.getClientInfo(c);

    const result = await c.get('services').authService.login({
      ...body,
      tenantId: headers['x-tenant-id'],
      ip,
      userAgent,
    });

    if (result.status === 'MFA_REQUIRED') {
      return c.get('success')(
        c,
        {
          mfaRequired: true,
          mfaToken: result.mfaToken,
        },
        'AUTH.LOGIN_SUCCESS',
      );
    }

    c.get('services').cookieService.setSessionCookie(
      c,
      result.refreshToken,
      result.session.expiresAt,
    );

    return c.get('success')(
      c,
      {
        mfaRequired: false,
        user: result.user,
        accessToken: result.accessToken,
      },
      'AUTH.LOGIN_SUCCESS',
    );
  },
);

export default loginRoute;
