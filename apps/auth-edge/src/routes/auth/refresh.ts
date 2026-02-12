import { ApiError } from '@axiom/utils';
import { type Context, Hono } from 'hono';
import { ClientService } from '@/lib/client.service';
import { CookieService } from '@/lib/cookie.service';

import type { HonoContext } from '@/types';

const refreshRoute = new Hono<HonoContext>();

refreshRoute.post('/', async (c: Context<HonoContext>) => {
  const cookie = new CookieService().getSessionCookie(c);

  if (!cookie) {
    throw new ApiError('AUTH.INVALID_SESSION');
  }

  const clientService = new ClientService();
  const { ip, userAgent } = clientService.getClientInfo(c);

  const session = await c.get('services').authService.refreshSession(cookie, ip, userAgent);

  new CookieService().setSessionCookie(c, session.refreshToken, session.session.expiresAt);

  return c.get('success')(c, { accessToken: session.accessToken }, 'AUTH.REFRESH_SUCCESS');
});

export default refreshRoute;
