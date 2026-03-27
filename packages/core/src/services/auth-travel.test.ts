/** biome-ignore-all lint/security/noSecrets: Testing */

import { AxiomEvent } from '@axiom/config';
import { eq, insertIdentity, insertTenant, insertUser, schema } from '@axiom/database';
import type { OutboxEvent } from 'node_modules/@axiom/database/src/schema';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestContext } from '@/testing/test-context';

describe('Velocity Calculations (Impossible Travel)', () => {
  let ctx: TestContext;
  let tenant: schema.Tenant;

  const coordinates = {
    nyc: { lat: 40.7128, long: -74.006 },
    london: { lat: 51.5074, long: -0.1278 },
  };

  beforeEach(async () => {
    ctx = await TestContext.create();
    tenant = await insertTenant(ctx.db, { id: ctx.tenantId });
    await ctx.keyService.generateKey('active');
  });

  afterEach(async () => {
    await ctx.teardown();
    vi.useRealTimers();
  });

  it('SECURITY_ALERT Even should issue after User login from far away', async () => {
    const user = await insertUser(ctx.db, tenant.id);
    const password = 'CorrectPassword123!';
    const validHash = await ctx.passwordService.hash(password);

    await insertIdentity(ctx.db, user.id, {
      provider: 'email',
      providerId: user.email,
      passwordHash: validHash,
    });

    const loginPayload = {
      email: user.email,
      tenantId: tenant.id,
      ip: '127.0.0.1',
      userAgent: 'vitest-agent',
      password: password,
    };

    // Login New york City

    const successResultNyc = await ctx.authService.login({
      ...loginPayload,
      lat: coordinates.nyc.lat,
      long: coordinates.nyc.long,
    });

    expect(successResultNyc.status).toBe('SUCCESS');

    // Login London

    const successResultLondon = await ctx.authService.login({
      ...loginPayload,
      lat: coordinates.london.lat,
      long: coordinates.london.long,
    });

    expect(successResultLondon.status).toBe('SUCCESS');

    const events = await ctx.db
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.tenantId, ctx.tenantId));

    const currentEvent = events.filter(
      (event: OutboxEvent) =>
        event.eventName === AxiomEvent.SECURITY_ALERT &&
        (event.payload as { userId: string }).userId === user.id,
    )[0];

    expect(currentEvent).toBeDefined();
    expect((currentEvent.payload as { reason: string }).reason).toBe('IMPOSSIBLE_TRAVEL');
    expect(
      (currentEvent.payload as { details: { velocity: string } }).details.velocity,
    ).toBeDefined();
  });

  it('User should able to login after actually Moving to different Location.', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-01-01T00:00:01'));

    const user = await insertUser(ctx.db, tenant.id);
    const password = 'CorrectPassword123!';
    const validHash = await ctx.passwordService.hash(password);

    await insertIdentity(ctx.db, user.id, {
      provider: 'email',
      providerId: user.email,
      passwordHash: validHash,
    });

    const loginPayload = {
      email: user.email,
      tenantId: tenant.id,
      ip: '127.0.0.1',
      userAgent: 'vitest-agent',
      password: password,
    };

    // Login New york City

    const successResultNyc = await ctx.authService.login({
      ...loginPayload,
      lat: coordinates.nyc.lat,
      long: coordinates.nyc.long,
    });

    expect(successResultNyc.status).toBe('SUCCESS');

    // Login London
    vi.setSystemTime(new Date('2026-01-02T00:00:01'));

    const successResultLondon = await ctx.authService.login({
      ...loginPayload,
      lat: coordinates.london.lat,
      long: coordinates.london.long,
    });

    expect(successResultLondon.status).toBe('SUCCESS');

    const events = await ctx.db
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.tenantId, ctx.tenantId));

    const currentEvent = events.filter(
      (event: OutboxEvent) =>
        event.eventName === AxiomEvent.SECURITY_ALERT &&
        (event.payload as { userId: string }).userId === user.id,
    )[0];

    expect(currentEvent).toBeUndefined();
  });
});
