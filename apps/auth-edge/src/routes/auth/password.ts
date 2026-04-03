import { AxiomEvent } from '@axiom/config';
import { ApiError } from '@axiom/utils';
import { Hono } from 'hono';
import { getValidData, validate } from '@/middleware/validation';
import { ForgotPasswordSchema, type ForgotPasswordSchemaType } from '@/schemas/auth';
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

export default passwordRouter;
