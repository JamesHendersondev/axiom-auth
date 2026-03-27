/** biome-ignore-all lint/style/useNamingConvention: req body req */
import { ApiError } from '@axiom/utils';
import { Hono } from 'hono';
import { getValidData, validate } from '@/middleware/validation';
import { M2MTokenSchema, type M2MTokenType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const tokenRoute = new Hono<HonoContext>();

tokenRoute.post('/', validate({ bodySchema: M2MTokenSchema }), async (c) => {
  const body = getValidData<M2MTokenType>(c);
  const services = c.get('services');

  const tenantId = c.req.header('x-tenant-id');

  if (!tenantId) {
    throw new ApiError(
      'SYSTEM.INVALID_REQUEST_HEADERS',
      'The X-Tenant-Id header is required for M2M authentication.',
    );
  }

  const agentAuth = await services.authService.validateAgentCredentials(
    tenantId,
    body.client_id,
    body.client_secret,
  );

  const accessToken = await services.tokenService.signAgentToken(
    agentAuth.agentId,
    tenantId,
    agentAuth.scopes,
  );

  return c.get('success')(
    c,
    {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: 3600,
    },
    'AUTH.TOKEN_ISSUED',
  );
});

export default tokenRoute;
