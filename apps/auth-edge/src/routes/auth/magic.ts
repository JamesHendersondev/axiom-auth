import { ApiError } from '@axiom/utils';
import { type Context, Hono } from 'hono';
import { getValidData, getValidHeaders, validate } from '@/middleware/validation';
import {
  AuthHeadersSchema,
  type AuthHeadersType,
  LoginSchema,
  type LoginType,
} from '@/schemas/auth';
import type { HonoContext } from '@/types';

const magicRouter = new Hono<HonoContext>();

magicRouter.post(
  '/login',
  validate({ bodySchema: LoginSchema, headerSchema: AuthHeadersSchema }),
  async (c: Context<HonoContext>) => {
    const body = getValidData<LoginType>(c);
    const headers = getValidHeaders<AuthHeadersType>(c);

    const { magicLinkService, uof } = c.get('services');

    const user = await uof.execute(async (scope) => scope.users.findByEmail(body.email));

    if (user) {
      await magicLinkService.createToken(user.email, headers['x-tenant-id']);
    }

    return c.get('success')(c, {}, 'AUTH.MAGIC_LINK_SENT');
  },
);

magicRouter.get('/verify', async (c: Context<HonoContext>) => {
  const token = c.req.query('t');
  if (!token) throw new ApiError('AUTH.INVALID_SESSION');

  const { magicLinkService, authService, cookieService, uof, clientService } = c.get('services');

  const { email } = await magicLinkService.verifyToken(token);

  const user = await uof.execute(async (scope) => scope.users.findByEmail(email));
  if (!user) throw new ApiError('AUTH.USER_NOT_FOUND');

  const { ip, userAgent } = clientService.getClientInfo(c);

  const result = await authService.finalizeAuthentication(user, ip, userAgent);

  cookieService.setSessionCookie(c, result.refreshToken, result.session.expiresAt);

  return c.get('success')(
    c,
    { accessToken: result.accessToken, user: result.user },
    'AUTH.LOGIN_SUCCESS',
  );
});

export default magicRouter;
