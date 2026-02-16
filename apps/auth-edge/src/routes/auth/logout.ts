import { ApiError } from '@axiom/utils';
import { type Context, Hono } from 'hono';

import type { HonoContext } from '@/types';

const logOut = new Hono<HonoContext>();

logOut.post('/', async (c: Context<HonoContext>) => {
  const { cookieService, authService } = c.get('services');
  const cookie = cookieService.getSessionCookie(c);

  if (!cookie) {
    throw new ApiError('AUTH.INVALID_SESSION');
  }

  await authService.logout(cookie);

  cookieService.clearSessionCookie(c);

  return c.get('success')(c, {}, 'AUTH.LOGOUT_SUCCESS');
});

export default logOut;
