import { ApiError } from '@axiom/utils';
import { type Context, Hono } from 'hono';

import type { HonoContext } from '@/types';

const refreshRoute = new Hono<HonoContext>();

refreshRoute.post('/', async (c: Context<HonoContext>) => {
  const cookieService = c.get('services').cookieService;
  const cookie = cookieService.getSessionCookie(c);

  if (!cookie) {
    throw new ApiError('AUTH.INVALID_SESSION');
  }

  const { ip, userAgent } = c.get('services').clientService.getClientInfo(c);

  const session = await c.get('services').authService.refreshSession(cookie, ip, userAgent);

  cookieService.setSessionCookie(c, session.refreshToken, session.session.expiresAt);

  return c.get('success')(c, { accessToken: session.accessToken }, 'AUTH.REFRESH_SUCCESS');
});

export default refreshRoute;
