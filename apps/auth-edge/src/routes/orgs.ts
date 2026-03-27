import { Permission } from '@axiom/config';
import { Hono } from 'hono';
import requireAuth from '@/middleware/auth';
import { requirePermission } from '@/middleware/rbac';
import { servicesMiddleware } from '@/middleware/services';
import { validate } from '@/middleware/validation';
import { AuthHeadersSchema } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const orgsRouter = new Hono<HonoContext>();

orgsRouter.use('*', validate({ headerSchema: AuthHeadersSchema }), servicesMiddleware, requireAuth);

orgsRouter.get('/:id/members', requirePermission(Permission.MEMBER_READ), async (c) => {
  return c.json({ members: [] });
});

orgsRouter.post('/:id/invites', requirePermission(Permission.MEMBER_INVITE), async (c) => {
  return c.json({ success: true });
});

orgsRouter.delete('/:id', requirePermission(Permission.ORG_DELETE), async (c) => {
  return c.json({ success: true });
});

export default orgsRouter;
