import { Permission } from '@axiom/config';
import { eq, schema } from '@axiom/database';
import { ApiError } from '@axiom/utils';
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
  const orgId = c.req.param('id');

  if (!orgId) {
    throw new ApiError('SYSTEM.INVALID_REQUEST_BODY', 'Organization ID is required');
  }

  const services = c.get('services');

  const members = await services.uof.execute(async (scope) => {
    const org = await scope.organizations.findById(orgId);
    if (!org) {
      throw new ApiError('ORG.NOT_FOUND');
    }

    const records = await scope.db.query.organizationMembers.findMany({
      where: (members, { eq }) => eq(members.organizationId, orgId),
      with: {
        user: true,
        role: true,
      },
    });

    return records.map((m) => ({
      id: m.user.id,
      email: m.user.email,
      name: m.user.name,
      role: m.role.name,
      joinedAt: m.createdAt,
    }));
  });

  return c.get('success')(c, { members }, 'SYSTEM.SUCCESS');
});

orgsRouter.delete('/:id', requirePermission(Permission.ORG_DELETE), async (c) => {
  const orgId = c.req.param('id');

  if (!orgId) {
    throw new ApiError('SYSTEM.INVALID_REQUEST_BODY', 'Organization ID is required');
  }

  const services = c.get('services');

  await services.uof.execute(async (scope) => {
    const org = await scope.organizations.findById(orgId);
    if (!org) {
      throw new ApiError('ORG.NOT_FOUND');
    }

    await scope.db.delete(schema.organizations).where(eq(schema.organizations.id, orgId));
  });

  return c.get('success')(c, {}, 'SYSTEM.SUCCESS');
});

export default orgsRouter;
