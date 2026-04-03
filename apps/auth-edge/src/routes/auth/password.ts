import { AxiomEvent } from '@axiom/config';
import { ApiError } from '@axiom/utils';
import { Hono } from 'hono';
import { getValidData, validate } from '@/middleware/validation';
import {
  ForgotPasswordSchema,
  type ForgotPasswordSchemaType,
  ResetPasswordSchema,
  type ResetPasswordSchemaType,
} from '@/schemas/auth';
import type { HonoContext } from '@/types';

const passwordRouter = new Hono<HonoContext>();

passwordRouter.post('/forgot', validate({ bodySchema: ForgotPasswordSchema }), async (c) => {
  const { email } = getValidData<ForgotPasswordSchemaType>(c);
  const services = c.get('services');
  const tenantId = c.req.header('x-tenant-id');

  if (!tenantId) throw new ApiError('AUTH.INVALID_CREDENTIALS');

  await services.uof.execute(async (scope) => {
    const user = await scope.users.findByEmail(email);

    if (user) {
      const token = await services.recoveryTokenService.generateToken(email, tenantId);

      scope.queueEvent(AxiomEvent.PASSWORD_RECOVERY_REQUESTED, {
        userId: user.id,
        email: user.email,
        tenantId: tenantId,
        token: token,
      });
    }
  });

  return c.get('success')(c, {}, 'AUTH.RECOVERY_EMAIL_SENT');
});

passwordRouter.post('/reset', validate({ bodySchema: ResetPasswordSchema }), async (c) => {
  const { token, newPassword } = getValidData<ResetPasswordSchemaType>(c);
  const services = c.get('services');

  const payload = await services.recoveryTokenService.verifyAndConsume(token);

  const newHash = await services.passwordService.hash(newPassword);

  await services.uof.execute(async (scope) => {
    const user = await scope.users.findByEmail(payload.email);

    if (!user) {
      throw new ApiError('AUTH.USER_NOT_FOUND');
    }

    await scope.users.updatePassword(user.id, 'email', newHash);

    await services.sessionService.revokeAllUserSessions(user.id);

    c.get('logger').info(
      { userId: user.id },
      'Password reset successful. Global sessions revoked.',
    );
  });

  return c.get('success')(c, {}, 'SYSTEM.SUCCESS');
});

export default passwordRouter;
