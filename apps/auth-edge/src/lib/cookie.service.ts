import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';

const COOKIE_NAME = '__Host-refresh_token';

export class CookieService {
  async setSessionCookie(c: Context, token: string, expiresAt: Date) {
    const maxAge = Math.floor((expiresAt.getTime() - Date.now()) / 1000);
    setCookie(c, COOKIE_NAME, token, {
      httpOnly: true,
      secure: c.env.APP_ENV === 'production',
      sameSite: 'Lax',
      path: '/',
      maxAge,
    });
  }

  getSessionCookie(c: Context) {
    return getCookie(c, COOKIE_NAME);
  }

  clearSessionCookie(c: Context) {
    deleteCookie(c, COOKIE_NAME, {
      path: '/',
      secure: c.env.APP_ENV === 'production',
    });
  }
}
