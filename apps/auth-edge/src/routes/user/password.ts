import { ApiError } from '@axiom/utils';
import { Hono } from 'hono';

import requireAuth from '@/middleware/auth';
import { servicesMiddleware } from '@/middleware/services';
import { getValidData, validate } from '@/middleware/validation';
import {
  AuthHeadersSchema,
  ChangePasswordSchema,
  type ChangePasswordSchemaType,
} from '@/schemas/auth';
import type { HonoContext } from '@/types';

const userRouter = new Hono<HonoContext>();

userRouter.patch(
  '/me/password',
  validate({ headerSchema: AuthHeadersSchema }),
  servicesMiddleware,
  requireAuth,
  validate({ bodySchema: ChangePasswordSchema }),
  async (c) => {
    const { currentPassword, newPassword } = getValidData<ChangePasswordSchemaType>(c);
    const services = c.get('services');
    const authUser = c.get('user');

    await services.uof.execute(async (scope) => {
      const user = await scope.users.findById(authUser.sub);
      if (!user) throw new ApiError('AUTH.USER_NOT_FOUND');

      const identity = user.identities.find((id) => id.provider === 'email');
      if (!identity?.passwordHash) {
        throw new ApiError(
          'AUTH.INVALID_CREDENTIALS',
          'No password identity found for this account.',
        );
      }

      const isOldPasswordValid = await services.passwordService.verify(
        identity.passwordHash,
        currentPassword,
      );

      if (!isOldPasswordValid) {
        throw new ApiError(
          'AUTH.INVALID_CREDENTIALS',
          'The current password provided is incorrect.',
        );
      }

      const newHash = await services.passwordService.hash(newPassword);
      await scope.users.updatePassword(user.id, 'email', newHash);

      c.get('logger').info({ userId: user.id }, 'User successfully changed their password.');
    });

    return c.get('success')(c, {}, 'SYSTEM.SUCCESS');
  },
);

export default userRouter;
