/** biome-ignore-all lint/style/useNamingConvention: ENV */

import { OutboxStatus } from '@axiom/config';
import { RedisService, UpstashAdapter } from '@axiom/core';
import * as schema from '@axiom/database';
import { outbox } from '@axiom/database';
import { env } from '@axiom/utils/env';
import { Redis } from '@upstash/redis';
import { and, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import type { Context } from 'hono';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { outboxProcessor } from './outbox-processor';

describe('Outbox Processor Middleware', () => {
  const sql = postgres(env.DATABASE_URL);

  const db = drizzle(sql, { schema });

  const redisClient = new Redis({
    url: env.EDGE_REDIS_URL,
    token: env.EDGE_REDIS_TOKEN,
  });

  const redisService = new RedisService(new UpstashAdapter(redisClient));

  let tenantId: string;

  beforeAll(async () => {
    const [tenant] = await db
      .insert(schema.tenants)
      .values({
        name: 'Outbox Test Tenant',
        slug: `outbox-test-${crypto.randomUUID()}`,
      })
      .returning();

    tenantId = tenant.id;
  });

  afterAll(async () => {
    await sql.end();
  });

  it('should publish pending events and mark them as processed', async () => {
    const eventName = 'TEST_EVENT';
    const payload = { test: true };

    const [event] = await db
      .insert(outbox)
      .values({
        status: OutboxStatus.PENDING,
        payload,
        tenantId,
        eventName,
      })
      .returning();

    let capturedPromise: Promise<unknown> | undefined;

    const mockContext = {
      req: {
        header: vi.fn().mockImplementation((name: string) => {
          if (name.toLowerCase() === 'x-tenant-id') return tenantId;
          return null;
        }),
      },
      env: {
        DATABASE_URL: env.DATABASE_URL,
        EDGE_REDIS_URL: env.EDGE_REDIS_URL,
        EDGE_REDIS_TOKEN: env.EDGE_REDIS_TOKEN,
        APP_ENV: 'test',
      },
      get: vi.fn().mockImplementation((key: string) => {
        if (key === 'services') return { redisService };
        return null;
      }),
      executionCtx: {
        waitUntil: (promise: Promise<unknown>) => {
          capturedPromise = promise;
        },
      },
    } as unknown as Context;

    const next = vi.fn().mockResolvedValue(undefined);

    await outboxProcessor(mockContext, next);

    if (capturedPromise) {
      await capturedPromise;
    }

    const processedEvent = await db
      .select()
      .from(outbox)
      .where(and(eq(outbox.id, event.id), eq(outbox.status, OutboxStatus.PROCESSED)))
      .limit(1);

    expect(processedEvent.length).toBe(1);
    expect(processedEvent[0].processedAt).not.toBeNull();
  });
});
