import { ApiError } from '@axiom/utils';
import { type Context, Hono } from 'hono';
import { CookieService } from '@/lib/cookie.service';

import type { HonoContext } from '@/types';

const logOut = new Hono<HonoContext>();

logOut.post('/', async (c: Context<HonoContext>) => {
  const cookie = new CookieService().getSessionCookie(c);

  if (!cookie) {
    throw new ApiError('AUTH.INVALID_SESSION');
  }

  await c.get('services').authService.logout(cookie);

  return c.get('success')(c, {}, 'AUTH.LOGOUT_SUCCESS');
});

export default logOut;
