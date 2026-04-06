/** biome-ignore-all lint/security/noSecrets: This is cache Control data not secret. */

import { OIDC_METADATA } from '@axiom/config';
import { Hono } from 'hono';
import type { HonoContext } from '@/types';

const openidConfig = new Hono<HonoContext>();

openidConfig.get('/', (c) => {
  c.header('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
  return c.json(OIDC_METADATA);
});

export default openidConfig;
