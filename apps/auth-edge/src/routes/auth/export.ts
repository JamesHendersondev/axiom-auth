import { AxiomEvent } from '@axiom/config';
import { ApiError } from '@axiom/utils';
import { Hono } from 'hono';
import requireAuth from '@/middleware/auth';
import type { HonoContext } from '@/types';

const exportRouter = new Hono<HonoContext>();

exportRouter.post('/', requireAuth, async (c) => {
  const services = c.get('services');
  const user = c.get('user');
  const tenantId = c.req.header('x-tenant-id');

  if (!tenantId) throw new ApiError('SYSTEM.INVALID_REQUEST_HEADERS');

  const job = await services.uof.execute(async (scope) => {
    const newJob = await scope.exports.create({ status: 'PENDING' });

    scope.queueEvent(AxiomEvent.DATA_EXPORT_REQUESTED, {
      jobId: newJob.id,
      tenantId: tenantId,
      requestorId: user.sub,
    });

    return newJob;
  });

  return c.get('success')(c, { jobId: job.id }, 'SYSTEM.SUCCESS');
});

export default exportRouter;
