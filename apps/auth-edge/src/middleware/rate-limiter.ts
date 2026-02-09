import { RATE_LIMIT_CONFIG } from '@axiom/config';
import { CacheKeys, RateLimitService, RedisService, UpstashAdapter } from '@axiom/core';
import { ApiError } from '@axiom/utils';
import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

export const rateLimiter = async (c: Context<HonoContext>, next: Next) => {
  if (c.env.APP_ENV === 'test') {
    return await next();
  }

  const ip = c.req.header('CF-Connecting-IP') || c.req.header('x-forwarded-for') || '127.0.0.1';
  const connection = c.get('connections')(c);
  const redisService = new RedisService(new UpstashAdapter(connection.redis));
  const rateLimitService = new RateLimitService(redisService);
  const key = CacheKeys.rateLimit.ip(ip);
  const limit = RATE_LIMIT_CONFIG.DEFAULT.POINTS;
  const windowMs = RATE_LIMIT_CONFIG.DEFAULT.DURATION_SECONDS * 1000;
  const allowed = await rateLimitService.checkLimit(key, limit, windowMs);

  if (!allowed) {
    c.header('Retry-After', RATE_LIMIT_CONFIG.DEFAULT.DURATION_SECONDS.toString());
    throw new ApiError('SYSTEM.RATE_LIMIT_EXCEEDED');
  }

  return await next();
};
