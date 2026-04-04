import { Hono } from 'hono';
import requireAuth from '@/middleware/auth';
import { servicesMiddleware } from '@/middleware/services';
import { validate } from '@/middleware/validation';
import { AuthHeadersSchema } from '@/schemas/auth';
import type { HonoContext } from '@/types';
import { ApiError } from '@axiom/utils';

const userRouter = new Hono<HonoContext>();

userRouter.use('*', validate({ headerSchema: AuthHeadersSchema }), servicesMiddleware, requireAuth);

userRouter.get('/me', async (c) => {
  const services = c.get('services');
  const authUser = c.get('user');
  const logger = c.get('logger');

  const user = await services.uof.execute(async (scope) => {
    return await scope.users.findById(authUser.sub);
  });

  if (!user) {
    logger.error({ userId: authUser.sub }, 'Authenticated user not found in database');
    throw new ApiError('AUTH.USER_NOT_FOUND');
  }

  const profile = {
    id: user.id,
    tenantId: user.tenantId,
    email: user.email,
    name: user.name,
    role: user.role,
    emailVerifiedAt: user.emailVerifiedAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLoginAt: user.lastLoginAt,
  };

  return c.get('success')(c, profile, 'SYSTEM.SUCCESS');
});

export default userRouter;
