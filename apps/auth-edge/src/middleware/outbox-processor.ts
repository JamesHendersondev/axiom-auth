import { redisConstants, StreamProducer } from '@axiom/core';
import { OutboxRepository } from '@axiom/database';
import { logger } from '@axiom/utils';
import type { Context, Next } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import type { HonoContext } from '@/types';

export const outboxProcessor = async (c: Context<HonoContext>, next: Next) => {
  const response = await next();

  const processEvents = async (tenantId: string) => {
    const services = c.get('services');
    if (!services?.redisService) return;

    const { db } = getConnectionsFromEnv(c);
    const repo = new OutboxRepository(db);
    const producer = new StreamProducer(services.redisService);

    const pending = await repo.findPendingByTenant(tenantId);
    if (pending.length === 0) return;

    const processedIds: string[] = [];
    for (const event of pending) {
      try {
        await producer.publish(
          redisConstants.stream.authEvents,
          event.eventName,
          event.payload as object,
        );
        processedIds.push(event.id);
      } catch (err) {
        logger.error({ err, eventId: event.id }, 'Outbox publish failed');
      }
    }

    if (processedIds.length > 0) {
      await repo.markProcessed(processedIds);
    }
  };

  const task = async () => {
    const tenantId = c.req.header('x-tenant-id');
    if (tenantId) {
      await processEvents(tenantId).catch((err) => logger.error({ err }, 'Outbox task failed'));
    }
  };

  let hasContext = false;
  try {
    if (c.executionCtx) hasContext = true;
  } catch {
    /* Context missing in test environment */
  }

  if (hasContext) {
    c.executionCtx.waitUntil(task());
  } else {
    task();
  }

  return response;
};
