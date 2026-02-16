import { Hono } from 'hono';
import { servicesMiddleware } from '@/middleware/services';
import { validate } from '@/middleware/validation';
import loginRoute from '@/routes/auth/login';
import logOut from '@/routes/auth/logout';
import mfaVerifyRoute from '@/routes/auth/mfa-verify';
import refreshRoute from '@/routes/auth/refresh';
import registerRoute from '@/routes/auth/register';
import { AuthHeadersSchema } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const authRouter = new Hono<HonoContext>();

authRouter.use('*', validate({ headerSchema: AuthHeadersSchema }), servicesMiddleware);
authRouter.route('/login', loginRoute);
authRouter.route('/register', registerRoute);
authRouter.route('/refresh', refreshRoute);
authRouter.route('/logout', logOut);
authRouter.route('/mfa/verify', mfaVerifyRoute);

export default authRouter;
