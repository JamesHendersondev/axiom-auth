import { Hono } from 'hono';
import { servicesMiddleware } from '@/middleware/services';
import { validate } from '@/middleware/validation';
import loginRoute from '@/routes/auth/login';
import registerRoute from '@/routes/auth/register';
import { authHeadersSchema } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const authRouter = new Hono<HonoContext>();
const basePath = '/v1';

authRouter.use(
  `${basePath}/auth`,
  validate({ headerSchema: authHeadersSchema }),
  servicesMiddleware,
);
authRouter.route('/login', loginRoute);
authRouter.route('/register', registerRoute);

export default authRouter;
