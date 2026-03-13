import { getOauthProvider } from '@axiom/core';
import { ApiError } from '@axiom/utils';
import type { Context } from 'hono';
import { Hono } from 'hono';
import { getValidHeaders } from '@/middleware/validation';
import type { AuthHeadersType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const socialRedirect = new Hono<HonoContext>();

socialRedirect.get('/:provider', async (c: Context<HonoContext>) => {
  const tenantId = getValidHeaders<AuthHeadersType>(c)['x-tenant-id'];
  const provider = c.req.param('provider');

  const redirectTo = c.req.query('redirect_to');

  const services = c.get('services');

  if (!provider) {
    throw new ApiError('SYSTEM.INVALID_REQUEST_BODY', 'OAuth provider is required.');
  }

  const config = await services.uof.execute(async (scope) => {
    return scope.tenants.getOauthConfig(tenantId, provider);
  });

  if (!config || !config.isEnabled) {
    throw new ApiError('AUTH.INVALID_CREDENTIALS');
  }

  const state = services.oauthStateService.generateState(tenantId, redirectTo);

  services.cookieService.setOauthStateCookie(c, state);

  const callback = `${new URL(c.req.url).origin}/v1/auth/callback/${provider}`;

  const strategy = getOauthProvider(provider, {
    clientId: config.clientId,
    clientSecret: config.clientSecret,
    redirectUri: callback,
  });

  return c.redirect(strategy.getAuthUrl(state));
});

export default socialRedirect;
