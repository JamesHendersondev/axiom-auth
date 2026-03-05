import type { Context } from 'Hono';
import { Hono } from 'Hono';
import { secureHeaders } from 'hono/secure-headers';
import { loadTenantTheme } from '@/middleware/theme';
import type { HonoContext } from '@/types';
import LoginPage from '@/ui/pages/LoginPage';
import RegisterPage from '@/ui/pages/RegisterPage';

const uiRouter = new Hono<HonoContext>();

uiRouter.use('*', loadTenantTheme);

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

uiRouter.get('/login', async (c: Context<HonoContext>) => {
  const theme = c.get('theme');
  return c.html(LoginPage(theme));
});

uiRouter.get('/register', async (c: Context<HonoContext>) => {
  const theme = c.get('theme');
  return c.html(RegisterPage(theme));
});

export default uiRouter;
