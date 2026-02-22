import { AUTH_CONFIG } from '@axiom/config';
import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';

export class CookieService {
  setSessionCookie(c: Context, token: string, expiresAt: Date) {
    const maxAge = Math.floor((expiresAt.getTime() - Date.now()) / 1000);

    setCookie(c, AUTH_CONFIG.COOKIE_NAME, token, {
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
      path: '/',
      maxAge,
    });
  }

  getSessionCookie(c: Context) {
    return getCookie(c, AUTH_CONFIG.COOKIE_NAME);
  }

  clearSessionCookie(c: Context) {
    deleteCookie(c, AUTH_CONFIG.COOKIE_NAME, {
      path: '/',
      secure: true,
    });
  }

  setOauthStateCookie(c: Context, state: string) {
    setCookie(c, AUTH_CONFIG.OAUTH_STATE_COOKIE, state, {
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
      path: '/',
      maxAge: 600,
    });
  }

  getOauthStateCookie(c: Context) {
    return getCookie(c, AUTH_CONFIG.OAUTH_STATE_COOKIE);
  }

  clearOauthStateCookie(c: Context) {
    deleteCookie(c, AUTH_CONFIG.OAUTH_STATE_COOKIE, {
      path: '/',
      secure: true,
    });
  }
}
