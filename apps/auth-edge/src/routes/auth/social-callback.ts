import { getOauthProvider } from '@axiom/core';
import { ApiError } from '@axiom/utils';
import type { Context } from 'hono';
import { Hono } from 'hono';
import type { HonoContext } from '@/types';

const socialCallback = new Hono<HonoContext>();

socialCallback.get('/:provider', async (c: Context<HonoContext>) => {
  const provider = c.req.param('provider');
  const { code, state } = c.req.query();
  const services = c.get('services');

  if (!provider || !code || !state) {
    throw new ApiError('SYSTEM.INVALID_REQUEST_BODY', 'Missing required OAuth parameters.');
  }

  const cookieState = services.cookieService.getOauthStateCookie(c);
  if (!cookieState) {
    throw new ApiError('AUTH.INVALID_SESSION');
  }

  const validated = services.oauthStateService.validateState(state, cookieState);

  const config = await services.uof.execute(async (scope) => {
    return scope.tenants.getOauthConfig(validated.tid, provider);
  });

  if (!config || !config.isEnabled) {
    throw new ApiError('AUTH.INVALID_CREDENTIALS');
  }

  const callbackUrl = `${new URL(c.req.url).origin}/v1/auth/callback/${provider}`;
  const strategy = getOauthProvider(provider, {
    clientId: config.clientId,
    clientSecret: config.clientSecret,
    redirectUri: callbackUrl,
  });

  const token = await strategy.exchangeCode(code);
  const oAuthUser = await strategy.getUserProfile(token);

  const clientInfo = services.clientService.getClientInfo(c);
  const result = await services.authService.loginWithSocial(
    validated.tid,
    provider,
    oAuthUser.id,
    oAuthUser.email,
    clientInfo.ip,
    clientInfo.userAgent,
  );

  if (result.status === 'SUCCESS') {
    services.cookieService.setSessionCookie(c, result.refreshToken, result.session.expiresAt);
    services.cookieService.clearOauthStateCookie(c);

    const destination = validated.rd || '/dashboard';
    return c.redirect(destination);
  }

  if (result.status === 'MFA_REQUIRED') {
    return c.redirect(`/auth/mfa?token=${result.mfaToken}`);
  }

  throw new ApiError('SYSTEM.INTERNAL_ERROR');
});

export default socialCallback;
