import { Hono } from 'hono';
import requireAuth from '@/middleware/auth';
import { requirePermission } from '@/middleware/rbac';
import type { HonoContext } from '@/types';

const orgsRouter = new Hono<HonoContext>();

orgsRouter.use('*', requireAuth);

orgsRouter.get('/:id/members', requirePermission('member:read'), async (c) => {
  return c.json({ members: [] });
});

orgsRouter.post('/:id/invites', requirePermission('member:invite'), async (c) => {
  return c.json({ success: true });
});

orgsRouter.delete('/:id', requirePermission('org:delete'), async (c) => {
  return c.json({ success: true });
});

export default orgsRouter;
