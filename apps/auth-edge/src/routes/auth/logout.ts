import { ApiError } from '@axiom/utils';
import { type Context, Hono } from 'hono';

import type { HonoContext } from '@/types';

const logOut = new Hono<HonoContext>();

logOut.post('/', async (c: Context<HonoContext>) => {
  const cookieService = c.get('services').cookieService;
  const cookie = cookieService.getSessionCookie(c);

  if (!cookie) {
    throw new ApiError('AUTH.INVALID_SESSION');
  }

  await c.get('services').authService.logout(cookie);
  cookieService.clearSessionCookie(c);

  return c.get('success')(c, {}, 'AUTH.LOGOUT_SUCCESS');
});

export default logOut;
