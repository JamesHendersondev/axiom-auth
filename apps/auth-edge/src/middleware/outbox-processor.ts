import { redisConstants, StreamProducer } from '@axiom/core';
import { outbox } from '@axiom/database';
import { logger } from '@axiom/utils';
import { and, eq, inArray } from 'drizzle-orm';
import type { Context, Next } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import type { HonoContext } from '@/types';

export const outboxProcessor = async (c: Context<HonoContext>, next: Next) => {
  await next();

  const task = async () => {
    const tenantId = c.req.header('x-tenant-id');
    if (!tenantId) return;

    try {
      const { db } = getConnectionsFromEnv(c);
      const redisService = c.get('services').redisService;
      const producer = new StreamProducer(redisService);

      const pendingEvents = await db
        .select()
        .from(outbox)
        .where(and(eq(outbox.status, 'PENDING'), eq(outbox.tenantId, tenantId)))
        .limit(50);

      if (pendingEvents.length === 0) return;

      const processedIds: string[] = [];

      for (const event of pendingEvents) {
        try {
          await producer.publish(
            redisConstants.stream.authEvents,
            event.eventName,
            event.payload as object,
          );
          processedIds.push(event.id);
        } catch (err) {
          logger.error({ err, eventId: event.id }, 'Failed to publish outbox event');
        }
      }

      if (processedIds.length > 0) {
        await db
          .update(outbox)
          .set({
            status: 'PROCESSED',
            processedAt: new Date(),
          })
          .where(inArray(outbox.id, processedIds));
      }
    } catch (error) {
      logger.error({ err: error }, 'Outbox Processor Failed');
    }
  };

  // biome-ignore lint/suspicious/noImplicitAnyLet: Hono ExecutionContext type is complex to import here
  let executionCtx;
  try {
    executionCtx = c.executionCtx;
  } catch {
    //
  }

  if (executionCtx) {
    executionCtx.waitUntil(task());
  } else {
    await task();
  }
};
