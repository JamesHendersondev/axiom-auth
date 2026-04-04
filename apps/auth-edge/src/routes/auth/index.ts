import { Hono } from 'hono';
import { servicesMiddleware } from '@/middleware/services';
import { validate } from '@/middleware/validation';
import billingRoute from '@/routes/auth/billing';
import exportRouter from '@/routes/auth/export';
import loginRoute from '@/routes/auth/login';
import logOut from '@/routes/auth/logout';
import magicRouter from '@/routes/auth/magic';
import mfaVerifyRoute from '@/routes/auth/mfa-verify';
import passwordRouter from '@/routes/auth/password';
import refreshRoute from '@/routes/auth/refresh';
import registerRoute from '@/routes/auth/register';
import socialCallback from '@/routes/auth/social-callback';
import socialRedirect from '@/routes/auth/social-redirect';
import tokenRoute from '@/routes/auth/token';
import verifyEmailRoute from '@/routes/auth/verify-email';
import { AuthHeadersSchema } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const authRouter = new Hono<HonoContext>();

authRouter.use('*', validate({ headerSchema: AuthHeadersSchema }), servicesMiddleware);
authRouter.route('/login', loginRoute);
authRouter.route('/register', registerRoute);
authRouter.route('/refresh', refreshRoute);
authRouter.route('/logout', logOut);
authRouter.route('/mfa/verify', mfaVerifyRoute);
authRouter.route('/social', socialRedirect);
authRouter.route('/callback', socialCallback);
authRouter.route('/billing', billingRoute);
authRouter.route('/export', exportRouter);
authRouter.route('/token', tokenRoute);
authRouter.route('/magic', magicRouter);
authRouter.route('/password', passwordRouter);
authRouter.route('/verify-email', verifyEmailRoute);

export default authRouter;
