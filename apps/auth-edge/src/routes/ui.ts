import type { Context } from 'hono';
import { Hono } from 'hono';
import { secureHeaders } from 'hono/secure-headers';
import { servicesMiddleware } from '@/middleware/services';
import { loadTenantTheme } from '@/middleware/theme';
import { validate } from '@/middleware/validation';
import { AuthHeadersSchema } from '@/schemas/auth';
import type { HonoContext } from '@/types';
import LoginPage from '@/ui/pages/LoginPage';
import RegisterPage from '@/ui/pages/RegisterPage';

const uiRouter = new Hono<HonoContext>();

uiRouter.use(
  '*',
  secureHeaders({
    contentSecurityPolicy: {
      defaultSrc: ["'none'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      fontSrc: ["'self'"],
      connectSrc: ["'self'"],
      frameAncestors: ["'none'"],
      formAction: ["'self'"],
    },
  }),
);

uiRouter.get(
  '/login',
  validate({ headerSchema: AuthHeadersSchema }),
  servicesMiddleware,
  loadTenantTheme,
  async (c: Context<HonoContext>) => {
    const theme = c.get('theme');
    return c.html(LoginPage(theme));
  },
);

uiRouter.get(
  '/register',
  validate({ headerSchema: AuthHeadersSchema }),
  servicesMiddleware,
  loadTenantTheme,
  async (c: Context<HonoContext>) => {
    const theme = c.get('theme');
    return c.html(RegisterPage(theme));
  },
);

export default uiRouter;
