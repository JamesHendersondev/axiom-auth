import { type Context, Hono } from 'hono';
import { getValidData, getValidHeaders, validate } from '@/middleware/validation';
import { type AuthHeadersType, LoginSchema, type LoginType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const magicRouter = new Hono<HonoContext>();

magicRouter.post(
  '/login',
  validate({ bodySchema: LoginSchema }),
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

export default magicRouter;
