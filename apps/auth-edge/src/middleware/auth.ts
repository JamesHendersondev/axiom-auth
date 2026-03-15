import { ApiError } from '@axiom/utils';
import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

const requireAuth = async (c: Context<HonoContext>, next: Next) => {
  const authHeader = c.req.header('Authorization');

  if (!authHeader) throw new ApiError('AUTH.AUTH_HEADER_MISSING');

  const [scheme, token] = authHeader.split(' ');

  if (scheme.toLowerCase() !== 'bearer' || !token) {
    throw new ApiError('AUTH.AUTH_HEADER_MISSING');
  }

  try {
    const payload = await c.get('services').tokenService.verifyToken(token);
    c.set('user', payload);
    await next();
  } catch (error) {
    throw new ApiError('AUTH.INVALID_SESSION', error);
  }
};

export default requireAuth;
