/** biome-ignore-all lint/security/noSecrets: Testing ... */
import { TestContext } from '@axiom/core';
import { insertIdentity, insertTenant, insertUser } from '@axiom/database';
import {
  assertApiResponse,
  getAuthHeaders,
  getTestBindings,
  mockExecutionContext,
} from '@axiom/utils/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../index';
import { clearServicesCache } from '../lib/services';

describe('Account Recovery Security', () => {
  let ctx: TestContext;
  let testEnv: any;
  const password = 'OldPassword123!';
  const newPassword = 'NewSecurePassword456!';

  beforeAll(async () => {
    ctx = await TestContext.create();
    testEnv = getTestBindings(ctx.redisPrefix);
    clearServicesCache();

    await ctx.keyService.generateKey('active');
  });

  afterAll(async () => {
    await ctx.teardown();
  });
});
