import { RATE_LIMIT_CONFIG } from '@axiom/config';
import { CacheKeys } from '@axiom/core';
import { ApiError } from '@axiom/utils';
import { Redis } from '@upstash/redis';
import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

const SLIDING_WINDOW_LUA = `
  local key = KEYS[1]
  local limit = tonumber(ARGV[1])
  local windowMs = tonumber(ARGV[2])
  local now = tonumber(ARGV[3])
  local memberId = ARGV[4]

  local clearBefore = now - windowMs

  redis.call('ZREMRANGEBYSCORE', key, 0, clearBefore)
  local count = redis.call('ZCARD', key)

  if count < limit then
    redis.call('ZADD', key, now, memberId)
    redis.call('PEXPIRE', key, windowMs + 1000)
    return 1
  else
    return 0
  end
`;

export const rateLimiter = async (c: Context<HonoContext>, next: Next) => {
  const ip = c.req.header('CF-Connecting-IP') ?? '127.0.0.1';

  if (c.env.APP_ENV === 'test' && (ip === '127.0.0.1' || ip === 'localhost')) {
    return await next();
  }

  const redis = new Redis({
    url: c.env.EDGE_REDIS_URL,
    token: c.env.EDGE_REDIS_TOKEN,
  });

  const data = {
    limit: RATE_LIMIT_CONFIG.DEFAULT.POINTS,
    window: RATE_LIMIT_CONFIG.DEFAULT.DURATION_SECONDS * 1000,
    now: Date.now(),
    memberId: crypto.randomUUID(),
    key: CacheKeys.rateLimit.ip(ip),
  };

  const res = await redis.eval(
    SLIDING_WINDOW_LUA,
    [data.key],
    [data.limit, data.window, data.now, data.memberId],
  );

  if (res === 0) {
    c.header('Retry-After', RATE_LIMIT_CONFIG.DEFAULT.DURATION_SECONDS.toString());
    throw new ApiError('SYSTEM.RATE_LIMIT_EXCEEDED');
  }

  await next();
};
