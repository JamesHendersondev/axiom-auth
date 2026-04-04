import { type Context, Hono } from 'hono';
import { getValidData, validate } from '@/middleware/validation';
import { VerifyEmailSchema, type VerifyEmailType } from '@/schemas/auth';
import type { HonoContext } from '@/types';
import requireAuth from '@/middleware/auth';
import { ApiError } from '@axiom/utils';
import { RateLimitService } from '@axiom/core';
import { RATE_LIMIT_CONFIG } from '@axiom/config';

const verifyEmailRoute = new Hono<HonoContext>();

verifyEmailRoute.post(
  '/',
  validate({ bodySchema: VerifyEmailSchema }),
  async (c: Context<HonoContext>) => {
    const { token } = getValidData<VerifyEmailType>(c);
    const { authService } = c.get('services');

    await authService.verifyEmail(token);

    return c.get('success')(c, {}, 'SYSTEM.SUCCESS');
  },
);

verifyEmailRoute.post('/resend', requireAuth, async (c: Context<HonoContext>) => {
  const user = c.get('user');
  const services = c.get('services');
  const tenantId = c.req.header('x-tenant-id');

  if (!tenantId) throw new ApiError('SYSTEM.INVALID_REQUEST_HEADERS');

  const rateLimitService = new RateLimitService(services.redisService);
  const limitKey = `limit:resend:${user.sub}`;
  const isAllowed = await rateLimitService.checkLimit(
    limitKey,
    RATE_LIMIT_CONFIG.EMAIL_RESEND.POINTS,
    RATE_LIMIT_CONFIG.EMAIL_RESEND.DURATION_SECONDS * 1000,
  );

  if (!isAllowed) {
    c.header('Retry-After', RATE_LIMIT_CONFIG.EMAIL_RESEND.DURATION_SECONDS.toString());
    throw new ApiError(
      'SYSTEM.RATE_LIMIT_EXCEEDED',
      'Please wait before requesting another email.',
    );
  }

  await services.authService.resendVerificationEmail(user.sub, tenantId);

  return c.get('success')(c, {}, 'SYSTEM.SUCCESS');
});

export default verifyEmailRoute;
