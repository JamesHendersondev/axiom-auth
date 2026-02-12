import { type Context, Hono } from 'hono';
import { ClientService } from '@/lib/client.service';
import { CookieService } from '@/lib/cookie.service';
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

    const clientService = new ClientService();
    const { ip, userAgent } = clientService.getClientInfo(c);

    const result = await c.get('services').authService.login({
      ...body,
      tenantId: headers['x-tenant-id'],
      ip,
      userAgent,
    });

    const cookieService = new CookieService();
    cookieService.setSessionCookie(c, result.refreshToken, result.session.expiresAt);

    return c.get('success')(
      c,
      { user: result.user, accessToken: result.accessToken },
      'AUTH.LOGIN_SUCCESS',
    );
  },
);

export default loginRoute;
