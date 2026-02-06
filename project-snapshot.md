# Project Snapshot: C:\Dev\Projects\Axiom
Generated on: 02/06/2026 07:24:41
Git ignore rules: Applied (including nested .gitignore files)
---

---

## File: .dependency-cruiser.js

```javascript
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    /* RULE 1: Edge Isolation */
    {
      name: 'no-node-modules-in-edge',
      comment:
        'The Edge Runtime (Cloudflare) cannot use Node.js built-ins like fs, net, or crypto.',
      severity: 'error',
      from: { path: '^apps/auth-edge' },
      to: {
        dependencyTypes: ['core'], // "core" means Node built-ins (fs, path, etc)
        path: ['ioredis', 'pg', 'mysql2'],
      },
    },
    /* RULE 2: Strict Layering (Core cannot depend on Apps) */
    {
      name: 'no-upstream-imports',
      comment: 'Shared packages cannot import from apps. Logic flows down, not up.',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: '^apps/' },
    },
    /* RULE 3: No Circular Dependencies */
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: {
      path: 'node_modules',
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: './tsconfig.json',
    },
  },
};
```

---

## File: biome.json

```json
{
  "$schema": "https://biomejs.dev/schemas/2.3.11/schema.json",
  "vcs": {
    "enabled": true,
    "clientKind": "git",
    "useIgnoreFile": true
  },
  "files": {
    "ignoreUnknown": true,
    "includes": ["**/*.js", "**/*.jsx", "**/*.ts", "**/*.tsx", "**/*.json"],
    "maxSize": 1048576
  },
  "formatter": {
    "enabled": true,
    "formatWithErrors": false,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineEnding": "lf",
    "lineWidth": 100,
    "attributePosition": "auto",
    "bracketSameLine": false,
    "bracketSpacing": true
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true,
      "correctness": {
        "noUnusedImports": "error",
        "noUnusedVariables": "error",
        "useExhaustiveDependencies": "warn",
        "noConstAssign": "error",
        "noGlobalObjectCalls": "error",
        "noInvalidConstructorSuper": "error",
        "noUnreachable": "error",
        "noUnsafeFinally": "error",
        "noUndeclaredVariables": "error",
        "useHookAtTopLevel": "error",
        "useValidTypeof": "error",
        "useIsNan": "error"
      },
      "suspicious": {
        "noExplicitAny": "warn",
        "noConsole": "warn",
        "noDoubleEquals": "error",
        "noDebugger": "error",
        "noEmptyBlockStatements": "error",
        "noDuplicateClassMembers": "error",
        "noDuplicateObjectKeys": "error",
        "noDuplicateParameters": "error",
        "noRedeclare": "error",
        "noShadowRestrictedNames": "error",
        "noTsIgnore": "error",
        "useAdjacentOverloadSignatures": "error",
        "noVar": "error"
      },
      "style": {
        "useBlockStatements": "off",
        "noNonNullAssertion": "warn",
        "useImportType": "error",
        "useNodejsImportProtocol": "error",
        "useTemplate": "error",
        "useConst": "error",
        "useExportType": "error",
        "useShorthandAssign": "error",
        "useNamingConvention": "warn",
        "useConsistentArrayType": {
          "level": "error",
          "options": {
            "syntax": "shorthand"
          }
        },
        "noRestrictedImports": {
          "level": "error",
          "options": {
            "patterns": [
              {
                "group": ["lodash/*", "!lodash/get"],
                "message": "Prefer native methods or specific lodash utilities."
              }
            ]
          }
        },
        "useArrayLiterals": "error"
      },
      "complexity": {
        "noBannedTypes": "error",
        "noForEach": "off",
        "noUselessConstructor": "error",
        "noUselessTypeConstraint": "error",
        "useArrowFunction": "warn",
        "useFlatMap": "error",
        "useLiteralKeys": "error",
        "noExcessiveCognitiveComplexity": "warn"
      },
      "performance": {
        "noDelete": "error",
        "noAccumulatingSpread": "warn"
      },
      "security": {
        "noSecrets": {
          "level": "error",
          "options": {
            "entropyThreshold": 40
          }
        },
        "noGlobalEval": "error"
      },
      "nursery": {
        "useSortedClasses": "off"
      }
    }
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "single",
      "jsxQuoteStyle": "double",
      "quoteProperties": "asNeeded",
      "semicolons": "always",
      "trailingCommas": "all",
      "arrowParentheses": "always",
      "bracketSameLine": false,
      "bracketSpacing": true
    }
  },
  "json": {
    "parser": {
      "allowComments": true,
      "allowTrailingCommas": true
    },
    "formatter": {
      "enabled": true,
      "indentStyle": "space",
      "indentWidth": 2,
      "lineEnding": "lf",
      "lineWidth": 100
    }
  },
  "overrides": [
    {
      "includes": ["**/*.test.ts", "**/*.test.tsx", "**/__tests__/**"],
      "linter": {
        "rules": {
          "suspicious": {
            "noExplicitAny": "off"
          },
          "style": {
            "noNonNullAssertion": "off"
          },
          "complexity": {
            "useArrowFunction": "off"
          }
        }
      }
    },
    {
      "includes": ["**/*.svelte", "**/*.astro", "**/*.vue"],
      "linter": {
        "rules": {
          "style": {
            "useConst": "off",
            "useImportType": "off"
          },
          "correctness": {
            "noUnusedVariables": "off",
            "noUnusedImports": "off"
          }
        }
      }
    }
  ]
}
```

---

## File: commitlint.config.js

```javascript
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'body-max-line-length': [0, 'always', Infinity],
  },
};
```

---

## File: CONTRIBUTING.md

```markdown
# Contributing to Project Axiom

Welcome to the team. This is a high-performance, strict-governance monorepo. Please read this guide to understand the rules of engagement.

## 📂 Repository Structure

- **`apps/auth-edge`**: Cloudflare Workers (Hono). **Strictly Edge Runtime.** No Node.js built-ins allowed.
- **`apps/control-plane`**: Node.js Service (Fastify). Handles heavy compute and admin tasks.
- **`packages/core`**: Pure business logic. Platform-agnostic.
- **`packages/database`**: Drizzle ORM schemas and migrations.

## 🛠️ The Toolchain

We use a modern, fast toolchain. Do not use `npm` or `yarn`.

- **Package Manager**: `pnpm`
- **Build System**: `Turborepo`
- **Linter/Formatter**: `Biome.js` (Rust-based, replaces ESLint/Prettier)
- **Architecture Check**: `Dependency Cruiser`

## 🚦 Rules of the Road

1.  **Strict Boundaries**: You cannot import Node.js modules in `apps/auth-edge`. The build will fail.
2.  **Conventional Commits**: Commit messages must follow the standard:
    - `feat: add login route`
    - `fix: resolve race condition`
    - `chore: update dependencies`
3.  **No Dead Code**: We run `Knip` in CI. If you export a function but don't use it, the build fails.

## 💻 Common Commands

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Run strict checks (Lint + Architecture + Dead Code)
pnpm lint
pnpm dep:check
pnpm knip

# Build all apps
pnpm build
```

## 🧪 Testing

We use **Vitest**.

```bash
# Run all tests
pnpm test
```

---
*Quality is a constraint, not a feature.*
```

---

## File: knip.json

```json
{
  "$schema": "https://unpkg.com/knip@5/schema.json",
  "ignore": ["**/*.d.ts", ".dependency-cruiser.js"],
  "ignoreDependencies": [
    "pnpm",
    "turbo",
    "@biomejs/biome",
    "knip",
    "dependency-cruiser",
    "typescript"
  ],
  "workspaces": {
    ".": {
      "entry": ["scripts/*.ts"]
    },
    "apps/auth-edge": {
      "entry": ["src/index.ts", "src/worker.ts"]
    },
    "apps/control-plane": {
      "entry": ["src/index.ts", "src/server.ts"]
    },
    "packages/*": {
      "entry": ["src/index.ts"]
    }
  }
}
```

---

## File: lefthook.yml

```yaml
pre-commit:
  parallel: true
  commands:
    biome-check:
      glob: "*.{js,ts,cjs,mjs,d.cts,d.mts,json,jsonc}"
      run: pnpm biome check --write {staged_files} && git add {staged_files}

    # We will enable these later when we have actual code
    # dep-cruise:
    #   run: pnpm dep:check

commit-msg:
  commands:
    commitlint:
      run: pnpm commitlint --edit {1}
```

---

## File: package.json

```json
{
  "name": "axiom",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "build": "turbo build",
    "dev": "turbo dev",
    "lint": "biome check .",
    "lint:fix": "biome check --write .",
    "format": "biome format --write .",
    "dep:check": "depcruise --config .dependency-cruiser.js apps packages",
    "knip": "knip",
    "test": "vitest run",
    "typecheck": "turbo typecheck",
    "test:watch": "vitest"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "packageManager": "pnpm@10.28.2",
  "dependencies": {
    "@axiom/utils": "workspace:*",
    "@axiom/core": "workspace:*",
    "@axiom/database": "workspace:*"
  },
  "devDependencies": {
    "@biomejs/biome": "^2.3.11",
    "@commitlint/cli": "^20.3.1",
    "@commitlint/config-conventional": "^20.3.1",
    "@faker-js/faker": "^10.2.0",
    "@testcontainers/postgresql": "^11.11.0",
    "@types/pg": "^8.16.0",
    "dependency-cruiser": "^17.3.7",
    "dotenv": "^17.2.3",
    "ioredis": "^5.9.2",
    "knip": "^5.82.1",
    "lefthook": "^2.0.15",
    "pg": "^8.17.2",
    "testcontainers": "^11.11.0",
    "turbo": "^2.7.5",
    "typescript": "^5.9.3",
    "vite-tsconfig-paths": "^6.0.5",
    "vitest": "^4.0.18"
  }
}
```

---

## File: pnpm-workspace.yaml

```yaml
packages:
  - apps/*
  - packages/*

onlyBuiltDependencies:
  - esbuild
  - lefthook
  - sharp
  - workerd
```

---

## File: tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "baseUrl": ".",
    "paths": {
      "@axiom/core": ["./packages/core/src/index.ts"],
      "@axiom/utils": ["./packages/utils/src/index.ts"],
      "@axiom/types": ["./packages/types/src/index.ts"],
      "@axiom/config": ["./packages/config/src/index.ts"],
      "@axiom/database": ["./packages/database/src/index.ts"],
      "@/*": ["./src/*"]
    },
    "strict": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "composite": false,
    "declaration": true,
    "declarationMap": true
  },
  "exclude": ["node_modules", "dist"],
  "include": [".dependency-cruiser.js", "biome.json", "turbo.json"]
}
```

---

## File: turbo.json

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "typecheck": {
      "dependsOn": ["^typecheck"]
    },
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", "!.next/cache/**"]
    },
    "lint": {},
    "dev": {
      "cache": false,
      "persistent": true
    },
    "check": {}
  }
}
```

---

## File: vitest.config.ts

```typescript
import { resolve } from 'node:path';

import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    pool: 'threads',
    globalSetup: './tests/global-setup.ts',
    setupFiles: ['./tests/setup-file.ts'],

    include: [
      'apps/**/*.{test,spec}.ts',
      'packages/**/*.{test,spec}.ts',
      'tests/**/*.{test,spec}.ts',
    ],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/.{idea,git,cache,output,temp}/**',
    ],
    testTimeout: 10000,
  },
  resolve: {
    alias: {
      '@axiom/core': resolve(__dirname, './packages/core/src/index.ts'),
      '@axiom/utils': resolve(__dirname, './packages/utils/src/index.ts'),
      '@axiom/types': resolve(__dirname, './packages/types/src/index.ts'),
      '@axiom/config': resolve(__dirname, './packages/config/src/index.ts'),
      '@axiom/database': resolve(__dirname, './packages/database/src/index.ts'),
    },
  },
});
```

---

## File: apps\auth-edge\package.json

```json
{
  "name": "auth-edge",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "wrangler dev src/index.ts",
    "deploy": "wrangler deploy --minify src/index.ts",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@axiom/core": "workspace:*",
    "@axiom/database": "workspace:*",
    "@axiom/config": "workspace:*",
    "@axiom/utils": "workspace:*",
    "@upstash/redis": "^1.36.1",
    "drizzle-orm": "^0.38.4",
    "hono": "^4.6.14",
    "pino": "^9.14.0",
    "postgres": "^3.4.8"
  },
  "devDependencies": {
    "@cloudflare/workers-types": "^4.20241230.0",
    "typescript": "^5.7.3",
    "wrangler": "^3.101.0"
  }
}
```

---

## File: apps\auth-edge\tsconfig.json

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "types": ["@cloudflare/workers-types"],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src", "src/routes/.well-known/jwks.json.ts"]
}
```

---

## File: apps\auth-edge\src\index.test.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: ENV */

import { KeyService, RedisService, UpstashAdapter } from '@axiom/core';
import { KeyRepository } from '@axiom/database';
import { env } from '@axiom/utils';
import { Redis } from '@upstash/redis';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import app from '@/index';
import type { AppBindings } from '@/types';

const mockHandler = vi.fn().mockImplementation(() => {
  throw new Error('Boom');
});

describe('edge Redis testing', async () => {
  const testEnv: AppBindings = {
    APP_ENV: 'test',
    DATABASE_URL: env.DATABASE_URL,
    EDGE_REDIS_URL: env.EDGE_REDIS_URL,
    EDGE_REDIS_TOKEN: env.EDGE_REDIS_TOKEN,
  };

  const client = new Redis({
    url: testEnv.EDGE_REDIS_URL,
    token: testEnv.EDGE_REDIS_TOKEN,
  });

  const adapter = new UpstashAdapter(client);
  const clientService = new RedisService(adapter);

  const repo = new KeyRepository(drizzle(postgres(testEnv.DATABASE_URL)));
  const keyService = new KeyService(repo, clientService);

  beforeAll(async () => {
    app.get('/boom', mockHandler);
  });

  beforeEach(async () => {
    await client.flushall();
    mockHandler.mockClear();
  });

  it('should return valid JWKS', async () => {
    await keyService.generateKey('active');
    const res = await app.request('/.well-known/jwks.json', {}, testEnv);

    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toMatch(/application\/json/);

    const body = (await res.json()) as { keys: unknown[] };

    expect(body.keys.length).toBeGreaterThan(0);
  });

  it('should rate limit after 10 requests', async () => {
    for (let i = 1; i <= 10; i++) {
      const res = await app.request('/v1/health', {}, testEnv);
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toMatch(/application\/json/);
    }

    const res = await app.request('/v1/health', {}, testEnv);
    expect(res.status).toBe(429);
    expect(res.headers.get('Retry-After')).toBeDefined();
  });
  it('should propagate trace ID', async () => {
    const res = await app.request(
      '/v1/health',
      {
        headers: {
          'X-Request-Id': 'my-custom-trace-id',
        },
      },
      testEnv,
    );

    expect(res.status).toBe(200);
    expect(res.headers.get('X-Trace-Id')).toBe('my-custom-trace-id');
  });
  it('Health Check', async () => {
    const res = await app.request('/v1/health', {}, testEnv);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok', env: 'test' });
  });

  it('Global Error Handler', async () => {
    const res = await app.request('/boom', {}, testEnv);
    expect(mockHandler).toHaveBeenCalled();
    expect(res.status).toBe(500);
    const body = (await res.json()) as any;
    expect(body.error).toBe('Error');
    expect(body.message).toBe('Boom');
    expect(body.traceId).toBeDefined();
  });
});
```

---

## File: apps\auth-edge\src\index.ts

```typescript
import { logger } from '@axiom/utils';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';
import { globalErrorHandler } from '@/middleware/error-handler';
import { loggerMiddleware } from '@/middleware/logger';
import { rateLimiter } from '@/middleware/rate-limiter';
import jwks from '@/routes/.well-known/jwks.json';
import type { HonoContext } from '@/types';

const app = new Hono<HonoContext>();

app.use('*', requestId());
app.use('*', secureHeaders());
app.use('*', cors());

// Context Injection & Standard Headers
app.use('*', async (c, next) => {
  const traceId = c.get('requestId');
  c.set('traceId', traceId);
  c.set('logger', logger.child({ traceId }));

  c.header('X-Trace-Id', traceId);

  c.header('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');

  await next();
});

app.use('*', loggerMiddleware);

app.use('/v1/*', rateLimiter);

app.onError(globalErrorHandler);

app.route('/', jwks);

app.get('/v1/health', (c) => c.json({ status: 'ok', env: c.env.APP_ENV }));

export default app;
```

---

## File: apps\auth-edge\src\types.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: These are okay for Hono and Env */
import type { logger } from '@axiom/utils';

export interface AppBindings {
  DATABASE_URL: string;
  EDGE_REDIS_URL: string;
  EDGE_REDIS_TOKEN: string;
  APP_ENV: 'development' | 'production' | 'test';
}

export interface AppVariables {
  traceId: string;
  logger: typeof logger;
}

export type HonoContext = {
  Bindings: AppBindings;
  Variables: AppVariables;
};
```

---

## File: apps\auth-edge\src\middleware\error-handler.ts

```typescript
import { ApiError } from '@axiom/utils';
import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { HonoContext } from '@/types';

export const globalErrorHandler = async (err: unknown, c: Context<HonoContext>) => {
  const logger = c.get('logger');
  const traceId = c.get('traceId');

  c.header('X-Trace-Id', traceId);

  const statusCode: number = err instanceof ApiError ? err.statusCode : 500;

  if (statusCode >= 500) {
    logger.error(
      {
        err: err instanceof Error ? { message: err.message, stack: err.stack } : err,
        traceId,
      },
      'Critical system error caught by global handler',
    );
  } else {
    logger.warn(
      {
        message: err instanceof Error ? err.message : String(err),
        traceId,
      },
      'Request rejected due to client error',
    );
  }

  return c.json(
    {
      // biome-ignore lint/security/noSecrets: traceId is not a secret, it's a request correlation ID
      error: err instanceof Error ? err.name : 'InternalServerError',
      message: err instanceof Error ? err.message : 'An unexpected error occurred',
      traceId,
    },
    statusCode as ContentfulStatusCode,
  );
};
```

---

## File: apps\auth-edge\src\middleware\logger.ts

```typescript
import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

export const loggerMiddleware = async (c: Context<HonoContext>, next: Next) => {
  const start = Date.now();

  await next();

  const logger = c.get('logger');
  const traceId = c.get('traceId');

  logger.info({
    message: 'Request Completed',
    traceId,
    method: c.req.method,
    path: c.req.path,
    status: c.res.status,
    latencyMs: Date.now() - start,
    ip: c.req.header('CF-Connecting-IP') ?? '127.0.0.1',
  });
};
```

---

## File: apps\auth-edge\src\middleware\rate-limiter.ts

```typescript
import { RATE_LIMIT_CONFIG } from '@axiom/config';
import { ApiError } from '@axiom/utils';
import { Redis } from '@upstash/redis';
import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

const SLIDING_WINDOW_LUA = `
  local key = KEYS[1]
  local limit = tonumber(ARGV[1])
  local windowMs = tonumber(ARGV[2])
  local now = tonumber(ARGV[3])
  local memberId = ARGV[4]

  local clearBefore = now - windowMs

  redis.call('ZREMRANGEBYSCORE', key, 0, clearBefore)
  local count = redis.call('ZCARD', key)

  if count < limit then
    redis.call('ZADD', key, now, memberId)
    redis.call('PEXPIRE', key, windowMs + 1000)
    return 1 -- Success (True)
  else
    return 0 -- Blocked (False)
  end
`;

export const rateLimiter = async (c: Context<HonoContext>, next: Next) => {
  const redis = new Redis({
    url: c.env.EDGE_REDIS_URL,
    token: c.env.EDGE_REDIS_TOKEN,
  });

  const data = {
    limit: RATE_LIMIT_CONFIG.DEFAULT.POINTS,
    window: RATE_LIMIT_CONFIG.DEFAULT.DURATION_SECONDS * 1000,
    now: Date.now(),
    memberId: crypto.randomUUID(),
    key: `ratelimit:ip:${c.req.header('CF-Connecting-IP') ?? '127.0.0.1'}`,
  };

  const res = await redis.eval(
    SLIDING_WINDOW_LUA,
    [data.key],
    [data.limit, data.window, data.now, data.memberId],
  );

  if (res === 0) {
    c.header('Retry-After', '60');
    throw new ApiError('Too Many Requests', 429);
  }

  await next();
};
```

---

## File: apps\auth-edge\src\routes\.well-known\jwks.json.ts

```typescript
import { KeyService, RedisService, UpstashAdapter } from '@axiom/core';
import * as schema from '@axiom/database';
import { KeyRepository } from '@axiom/database';
import { Redis } from '@upstash/redis';
import { drizzle } from 'drizzle-orm/postgres-js';
import { Hono } from 'hono';
import postgres from 'postgres';
import type { HonoContext } from '@/types';

const jwks = new Hono<HonoContext>();

jwks.get('/.well-known/jwks.json', async (c) => {
  const { DATABASE_URL, EDGE_REDIS_URL, EDGE_REDIS_TOKEN } = c.env;

  const redisClient = new Redis({
    url: EDGE_REDIS_URL,
    token: EDGE_REDIS_TOKEN,
  });
  const adapter = new UpstashAdapter(redisClient);
  const redisService = new RedisService(adapter);

  const queryClient = postgres(DATABASE_URL);

  const db = drizzle(queryClient, { schema });

  const keyRepo = new KeyRepository(db);
  const keyService = new KeyService(keyRepo, redisService);

  const data = await keyService.getJwks();

  c.header('Cache-Control', 'public, max-age=3600, stale-while-revalidate=600');
  return c.json(data);
});

export default jwks;
```

---

## File: docs\API_STANDARDS.md

```markdown
# 🏛️ Axiom API Standards & Design Guide

This document defines the architectural constraints and communication patterns for all Axiom APIs. Every service (Edge or Control Plane) must adhere to these standards to ensure consistency, security, and observability across the platform.

## 1. Base URL & Versioning

All API endpoints must be versioned to prevent breaking changes for our users.

- **Format:** `https://<service>.<domain>/v<version>/`
- **Current Version:** `v1`
- **Example:** `https://auth.axiom.com/v1/login`

## 2. Standard Response Formats

We use JSON for all request and response bodies. We follow a strict structure to ensure predictable parsing.

### 2.1. Success Responses

Success responses should return the data directly or wrapped in a meaningful key.

**GET /v1/users/me**

```json
{
  "id": "user_01HGP...",
  "email": "sarah@example.com",
  "name": "Sarah Connor"
}
```

### 2.2. Error Responses (RFC 7807-ish)

All errors must return a standardized JSON object. We use a simplified version of RFC 7807 to provide enough context for both humans and machines.

```json
{
  "error": "ErrorName",
  "message": "A human-readable description of what went wrong.",
  "traceId": "req_550e8400-e29b-41d4-a716-446655440000"
}
```

- **`error`**: A PascalCase string identifying the error type (e.g., `ApiError`, `ValidationError`).
- **`message`**: A clear explanation. Avoid technical jargon or leaking internal stack traces.
- **`traceId`**: The unique request ID generated by our `requestId` middleware. This is the "Golden Thread" for debugging.

---

## 3. HTTP Status Code Dictionary

We use HTTP status codes to communicate the high-level result of a request.

| Code    | Name              | Usage in Axiom                                          |
| :------ | :---------------- | :------------------------------------------------------ |
| **200** | OK                | Request succeeded.                                      |
| **201** | Created           | Resource created (e.g., after Registration).            |
| **204** | No Content        | Success, but nothing to return (e.g., Logout).          |
| **400** | Bad Request       | The input data is malformed or failed validation (Zod). |
| **401** | Unauthorized      | Authentication is missing or the token is invalid.      |
| **403** | Forbidden         | Authenticated, but lacks permission for this resource.  |
| **404** | Not Found         | The resource or endpoint does not exist.                |
| **429** | Too Many Requests | The Rate Limiter has blocked the request.               |
| **500** | Internal Error    | An unhandled exception occurred in our code.            |

---

## 4. Headers

### 4.1. Request Headers

- **`Authorization`**: Must use the Bearer scheme: `Bearer <token>`.
- **`X-Axiom-Tenant`**: (Optional) Used to specify the tenant context if not derived from the domain.

### 4.2. Response Headers

- **`X-Trace-Id`**: Returns the `traceId` so clients can report it in support tickets.
- **`Retry-After`**: Sent with `429` responses, indicating how many seconds to wait.
- **`Cache-Control`**: Defaults to `no-store, max-age=0` for all auth-related endpoints.

---

## 5. Rate Limiting

We enforce a **Sliding Window** rate limit at the Edge.

- **Default Limit:** 10 requests per 60 seconds (per IP).
- **Behavior:** When the limit is exceeded, the API returns a `429 Too Many Requests` status.
- **Headers:** Clients should respect the `Retry-After` header to avoid further blocking.

---

## 6. Observability & Logging

Every request must produce a **Canonical Log Line** upon completion. This is handled by the `loggerMiddleware`.

**Fields logged for every request:**

- `method`, `path`, `status`, `latencyMs`, `traceId`, `ip`.

**Log Levels:**

- **ERROR:** Unhandled 500 exceptions.
- **WARN:** 4xx client errors (e.g., Rate limiting, Invalid credentials).
- **INFO:** Standard successful requests.
- **DEBUG:** Internal state changes (e.g., Redis connection ready).
```

---

## File: docs\DATA_LAYER.md

```markdown
# 💾 Data Layer Handbook (Drizzle & Multi-Tenancy)

The Axiom data layer is built on **Drizzle ORM** and **PostgreSQL**. Our core principle is **Row-Level Isolation**, meaning it must be syntactically impossible to access data without an explicit tenant context.

## 1. Entity Relationship Diagram (ERD)

We use a normalized schema to handle complex identity management.

| Table        | Role                                       | Key Relationships                         | Multi-Tenancy Key                  |
| :----------- | :----------------------------------------- | :---------------------------------------- | :--------------------------------- |
| `tenants`    | The root container (Workspace).            | 1:N with `users`                          | `id` (Primary Key)                 |
| `users`      | The internal profile (e.g., name, role).   | N:1 with `tenants`, 1:N with `identities` | `tenant_id` (Foreign Key)          |
| `identities` | The credentials (password hash, OAuth ID). | N:1 with `users`                          | Inherits `tenant_id` via `user_id` |

**Key Constraint:** The `users_tenant_email_idx` ensures that an email address is only unique _within_ a single tenant. Alice can sign up for both "Acme Corp" and "Beta Corp" with the same email.

## 2. Access Patterns: The Golden Rules

All interactions with the database must be done through one of the following patterns, which enforce security and transactional integrity.

### 2.1. Tenant-Scoped Access (`TenantScope`)

This is the standard way to read and write data. The `TenantScope` class ensures that a `WHERE tenant_id = ?` clause is automatically appended to every query.

**Usage:**

```typescript
// ❌ Anti-Pattern: Do not use the raw DB client for tenant data.
// const results = await db.select().from(users); // DANGEROUS!

// ✅ Correct Pattern: Instantiate with Tenant ID
const scope = new TenantScope(dbClient, "tenant_123");

// This query is guaranteed to only return users belonging to 'tenant_123'
const user = await scope.findUserByEmail("user@example.com");
```

**Security Enforcement:**
The `TenantScope` constructor accepts the `tenantId` and uses it as a private property. When executing write operations (like `createUser`), it **forces** the `tenant_id` to match the scope's context, ignoring any malicious or accidental ID passed in the input data.

### 2.2. Atomic Transactions (`UnitOfWork`)

For operations that involve multiple steps (e.g., creating a user and their first identity), we must wrap them in a transaction to ensure atomicity. The **Unit of Work (UoW)** pattern abstracts Drizzle's transaction API and provides the necessary `TenantScope` within the transaction context.

**Usage:**

```typescript
const uow = new UnitOfWork(dbClient, "tenant_123");

const result = await uow.execute(async (scope) => {
  // Step 1: Create the User (atomic)
  const [newUser] = await scope.createUser({
    email: "new@user.com",
    name: "New User",
  });

  // Step 2: Create the Identity (atomic)
  const [newIdentity] = await scope.createIdentity({
    userId: newUser.id,
    provider: "email",
    providerId: newUser.email,
    passwordHash: "argon2_hash",
  });

  // If Step 2 fails, Step 1 is rolled back.
  return { user: newUser, identity: newIdentity };
});
```

## 3. Anti-Patterns (Security Risks)

The following practices are forbidden in business logic files (`packages/core`, `apps/auth-edge`, `apps/control-plane`):

1.  **Direct Drizzle Client Usage:** Do not use the raw `db` client for any operation involving the `tenants`, `users`, or `identities` tables. **Always use `TenantScope` or `UnitOfWork`.**
2.  **Manual Transaction Management:** Do not manually pass Drizzle transaction objects (`tx`) between services. Use the `UnitOfWork` abstraction.
3.  **Missing `tenantId` in API:** Never rely on the client or user input to provide the `tenantId` for security checks. The `tenantId` must be derived from the authenticated session or the request context (e.g., domain name resolution) and injected into the `TenantScope`.
```

---

## File: docs\EVENTS.md

```markdown
#### **1. The Nervous System (Redis Streams)**

We use Redis Streams as our durable, asynchronous message bus. This decouples the primary request-response cycle from side effects.

**Core Principles:**

- **Durability:** Events persist in Redis until acknowledged.
- **At-Least-Once Delivery:** Uses the Pending Entries List (PEL) for reliability.
- **Consumer Groups:** Enables horizontal scaling of workers.

**Stream Catalog (from `constants.ts`):**

- **Stream Key:** `stream:auth:events`
- **Consumer Groups:** `group:audit`, `group:email`, `group:webhooks`

**The Contract:**
Every message in the stream contains two fields:

1.  `name`: The event identifier (e.g., `USER_CREATED`).
2.  `data`: A JSON-stringified object containing the payload.

#### **2. Caching Strategy**

We use the `@Cacheable` decorator for declarative caching.

**Key Generation:**
The key is constructed as: `${prefix}:${ClassName}:${MethodName}:${JSON.stringify(args)}`.

- **Note:** If no prefix is provided, it defaults to `cache`.

**The Singleflight Pattern:**
The decorator maintains a `pendingRequests` Map. If multiple calls for the same key occur while the first call is still "in-flight," all subsequent calls will wait for and return the result of the **same Promise**. This prevents database "stampedes."

**Requirement:**
Any class using this decorator **must** have a property named `redis` that holds an instance of `RedisService`.

#### **3. Best Practices**

1.  **Serialization:** Ensure payloads passed to `@Cacheable` or `StreamProducer` are JSON-serializable. Avoid passing complex class instances with methods.
2.  **Error Handling:** The `StreamConsumer` automatically logs failures but will `ACK` a message if the payload is malformed (to prevent "poison pill" messages from blocking the stream).
3.  **TTL:** Always specify a TTL in seconds. For `TenantConfig`, we recommend `3600` (1 hour).
```

---

## File: docs\SECURITY_ARCHITECTURE.md

```markdown
# 🛡️ Axiom Security Architecture & Cryptography Standards

---

## 1. Executive Summary

Axiom employs a **Zero-Trust, Edge-Native** security architecture. Unlike traditional systems that rely on perimeter defense (firewalls), Axiom assumes the network is hostile and enforces strict identity verification at the application layer.

We have explicitly rejected **JSON Web Tokens (JWT)** in favor of **PASETO (Platform-Agnostic Security Tokens)** to eliminate entire classes of cryptographic vulnerabilities (e.g., algorithm confusion attacks).

### Core Cryptographic Primitives

| Component            | Standard / Algorithm           | Usage                                                          |
| :------------------- | :----------------------------- | :------------------------------------------------------------- |
| **Access Tokens**    | **PASETO v4.public**           | Stateless API authorization. Signed using **Ed25519**.         |
| **Refresh Tokens**   | **High-Entropy Opaque String** | Stateful session management. Stored as **SHA-256** hash in DB. |
| **Data Encryption**  | **XChaCha20-Poly1305**         | Encryption of sensitive fields at rest (PII).                  |
| **Password Hashing** | **Argon2id**                   | User credential storage (Memory: 64MB, Iterations: 3).         |
| **Key Exchange**     | **ECDH (X25519)**              | Secure channel establishment where TLS is terminated.          |

---

## 2. Token Architecture (PASETO v4)

We use **PASETO v4** (Public) for Access Tokens. This format guarantees strong asymmetric signatures without the malleability of JWTs.

### 2.1 Why PASETO instead of JWT?

1.  **No Algorithm Negotiation:** JWT headers allow the attacker to specify the algorithm (`"alg": "none"` or switching HMAC for RSA). PASETO v4 hardcodes the algorithm (**Ed25519**), making "Algorithm Confusion" attacks impossible.
2.  **Canonical Format:** PASETO enforces a strict, distinct format that cannot be mistaken for other token types.
3.  **Modern Primitives:** v4 uses Ed25519 (EdDSA), which is faster and more secure against side-channel attacks than RSA.

### 2.2 Access Token Structure

The token is a URL-safe string composed of four parts separated by periods (`.`):

`v4.public.<payload>.<footer_optional>`

#### Payload Claims (JSON)

The payload is verified, not encrypted. It contains the minimal context required for authorization.

```json
{
  "iss": "axiom-auth",          // Issuer
  "sub": "user_01HGP...",       // Subject (User ID)
  "aud": "axiom-apps",          // Audience
  "exp": "2024-01-01T12:15:00Z",// Expiration (ISO 8601)
  "iat": "2024-01-01T12:00:00Z",// Issued At
  "jti": "tkn_8823...",         // Unique Token ID (for revocation checks)

  // Custom Claims (Context)
  "tid": "tenant_992...",       // Tenant ID (Multi-tenancy Scope)
  "org": "org_772...",          // Active Organization Context
  "role": "admin",              // Role within that Organization
  "scp": ["read:users", ...]    // Scopes / Capabilities
}
```

#### Footer (Plaintext)

The footer is authenticated by the signature but stored in plaintext. We use it for Key Identification to speed up verification.

```json
{
  "kid": "key_2024_v1" // Key ID used to sign this token
}
```

---

## 3. Key Management Strategy (KMS)

We implement a robust Key Management Service that handles the lifecycle of cryptographic keys. Hardcoded keys are strictly forbidden.

### 3.1 Key Hierarchy

1.  **Master Key (KEK):** Stored in AWS KMS or Cloudflare Secrets. Used only to encrypt the Data Keys in the database.
2.  **Signing Keys (DEK):** Ed25519 key pairs generated by the application. Stored encrypted in the `keys` table.

### 3.2 Key States & Lifecycle

To support zero-downtime rotation, keys move through four states:

1.  **Next (Generation):** A new key pair is generated but not yet used.
2.  **Active (Promotion):** The key is used to sign **new** tokens. It is published to the JWKS endpoint.
3.  **Standby (Demotion):** The key is no longer used for signing, but is still valid for **verifying** existing tokens (until they expire).
4.  **Retired (Revocation):** The key is deleted from the cache and database. Tokens signed by this key are now invalid.

### 3.3 Rotation Schedule

| Frequency         | Action             | Impact                                                             |
| :---------------- | :----------------- | :----------------------------------------------------------------- |
| **Every 30 Days** | Automated Rotation | `Active` becomes `Standby`. New `Active` key generated.            |
| **Emergency**     | Manual Trigger     | Immediate revocation of compromised key. Users forced to re-login. |

---

## 4. Verification Flow (The SDK Contract)

Services verifying tokens (e.g., the Node.js API or Edge Worker) must follow this strict procedure to ensure security.

### 4.1 Offline Verification (Zero-Latency)

To avoid a network round-trip to the Auth Service for every request, SDKs cache public keys locally.

1.  **Parse Header:** Extract the `kid` (Key ID) from the PASETO footer.
2.  **Cache Lookup:** Check local LRU cache for the Public Key matching `kid`.
    - _Hit:_ Proceed to verify.
    - _Miss:_ Fetch the latest keys from `/.well-known/jwks.json`, update cache, and retry.
3.  **Signature Check:** Verify the Ed25519 signature.
4.  **Claim Validation:**
    - Check `exp` > `now`.
    - Check `iss` == `axiom-auth`.
    - Check `aud` matches the service.

### 4.2 Online Revocation Check (High Security)

For critical actions (e.g., "Delete Organization"), services **MUST** perform an online check:

1.  Verify the token offline (as above).
2.  Call `GET /v1/auth/session/status` passing the `jti`.
3.  Auth Service checks Redis/DB to ensure the session hasn't been explicitly revoked (e.g., "Log out all devices").

---

## 5. Threat Model & Mitigations

| Threat                    | Mitigation Strategy                                                                                        |
| :------------------------ | :--------------------------------------------------------------------------------------------------------- |
| **Token Theft (XSS)**     | Access Tokens are short-lived (15m). Refresh Tokens are `HttpOnly` cookies (inaccessible to JS).           |
| **Token Theft (Network)** | TLS 1.3 required. HSTS enabled.                                                                            |
| **Replay Attacks**        | `jti` (Nonce) used for one-time tokens. Short TTLs reduce replay window.                                   |
| **Key Compromise**        | Automated rotation limits blast radius. Encrypted key storage prevents DB dumps from leaking private keys. |
| **Algorithm Confusion**   | PASETO v4 hardcodes the algorithm; no negotiation allowed.                                                 |
| **Downgrade Attacks**     | We do not support `v1` or `v2` PASETO tokens, only `v4`.                                                   |

---

## 6. Compliance & Auditing

- **PII Protection:** All Personally Identifiable Information is isolated in the `users` table and encrypted at rest.
- **Audit Logging:** Every cryptographic operation (Key Generation, Rotation, Verification Failure) is logged to the immutable Audit Log (ClickHouse) with high severity.
- **GDPR/CCPA:** The `sub` (Subject ID) is a random UUID, not an email or username, ensuring pseudonymization in logs.
```

---

## File: docs\TESTING.md

```markdown
# 🧪 Testing Strategy & Guide

## The Core Philosophy

"Tests must be faster than coffee."

We enforce **Parallel Execution** and **Strict Isolation**. This means:

1.  **No Shared State:** Test A cannot depend on Test B running first.
2.  **Clean Slate:** The database is wiped (`TRUNCATE`) before _every_ test file.
3.  **Real Infrastructure:** We test against real Postgres and Redis instances (via Localhost or Docker), not mocks.

## 🚦 Running Tests

```bash
# Run all tests
pnpm test

# Run in watch mode (re-runs on save)
pnpm test:watch
```

## 🏭 The Factory Pattern

**NEVER** hardcode IDs or emails. Hardcoded data causes collision errors when tests run in parallel.

**❌ BAD:**

```typescript
const user = { id: "user_1", email: "bob@test.com" }; // Will fail if another test uses "bob"
```

**✅ GOOD:**

```typescript
import { createUser } from "./factories";

const user = createUser("tenant_123"); // Generates random, valid data
```

## 🧩 Writing a New Test

Create a file ending in `.spec.ts` or `.test.ts`.

```typescript
import { describe, it, expect } from "vitest";
import { Pool } from "pg";

describe("User Service", () => {
  it("should create a user", async () => {
    // 1. Arrange
    const tenant = createTenant();

    // 2. Act
    // ... call your service ...

    // 3. Assert
    expect(true).toBe(true);
  });
});
```

## ⚠️ Troubleshooting

- **"Relation does not exist"**: Ensure your test database (`axiom_test`) exists and migrations have run.
- **"Connection refused"**: Ensure Postgres/Redis are running on the ports defined in `.env.test`.
```

---

## File: packages\config\package.json

```json
{
  "name": "@axiom/config",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.7.3"
  }
}
```

---

## File: packages\config\tsconfig.json

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "baseUrl": ".",
    "rootDir": "src",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## File: packages\config\src\index.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: These are Enum */

export enum KeyStatus {
  ACTIVE = 'active',
  STANDBY = 'standby',
  RETIRED = 'retired',
}

export enum KeyAlgorithm {
  EdDSA = 'EdDSA',
}

export const KMS_CONFIG = {
  ROTATION_INTERVAL_DAYS: 30,
  GRACE_PERIOD_DAYS: 7,
  TOKEN_EXPIRY_SECONDS: 900,
  CACHE_TTL: {
    PRIVATE_KEY: 3600,
    PUBLIC_KEY: 86400,
    JWKS: 3600,
  },
} as const;

export const RATE_LIMIT_CONFIG = {
  DEFAULT: {
    POINTS: 10,
    DURATION_SECONDS: 60,
  },
  STRICT: {
    POINTS: 5,
    DURATION_SECONDS: 60,
  },
} as const;
```

---

## File: packages\core\package.json

```json
{
  "name": "@axiom/core",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": {
      "types": "./src/index.ts",
      "import": "./src/index.ts"
    }
  },
  "scripts": {
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@axiom/database": "workspace:*",
    "@axiom/utils": "workspace:*",
    "@axiom/config": "workspace:*",
    "@upstash/redis": "^1.36.1",
    "drizzle-orm": "^0.45.1",
    "ioredis": "^5.4.2",
    "jose": "^6.1.3",
    "paseto": "^3.1.4",
    "postgres": "^3.4.8"
  },
  "devDependencies": {
    "@types/node": "^22.10.5",
    "typescript": "^5.7.3"
  }
}
```

---

## File: packages\core\tsconfig.json

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "baseUrl": ".",
    "rootDir": "src",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## File: packages\core\src\constants.ts

```typescript
export const redisConstants = {
  stream: {
    authEvents: 'stream:auth:events',
  },
  group: {
    audit: 'group:audit',
    email: 'group:email',
    webhooks: 'group:webhooks',
  },
};
```

---

## File: packages\core\src\index.ts

```typescript
export * from './constants';
export * from './crypto/key.service';
export * from './crypto/token.service';
// export * from './infrastructure/redis/messaging/stream.consumer';
// export * from './infrastructure/redis/messaging/stream.producer';
export * from './infrastructure/redis/adapters/upstash.adapter';
export * from './infrastructure/redis/decorators/cache.decorator';
// export * from './infrastructure/redis/adapters/ioredis.adapter';
export * from './infrastructure/redis/services/redis.service';
```

---

## File: packages\core\src\crypto\crypto.test.ts

```typescript
import * as schema from '@axiom/database';
import { KeyRepository, UnitOfWork } from '@axiom/database';
import { env } from '@axiom/utils';
import { drizzle } from 'drizzle-orm/postgres-js';
import Redis from 'ioredis';
import postgres from 'postgres';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { KeyService } from '@/crypto/key.service';
import { TokenService } from '@/crypto/token.service';
import { IoRedisAdapter } from '@/infrastructure/redis/adapters/ioredis.adapter';
import { RedisService } from '@/infrastructure/redis/services/redis.service';

describe('Crypto testing', async () => {
  const queryClient = postgres(env.DATABASE_URL);
  const db = drizzle(queryClient, { schema }) as any;
  const unitOfWork = new UnitOfWork(db, 'system');
  const keyRepository = new KeyRepository(db, unitOfWork);
  const redisClient = new Redis(env.REDIS_URL);
  const adapter = new IoRedisAdapter(redisClient);
  const redisService = new RedisService(adapter);
  const keyService = new KeyService(keyRepository, redisService);
  const tokenService = new TokenService(keyService);

  beforeEach(async () => {
    vi.useRealTimers();
    await redisClient.flushall();
    await db.delete(schema.keys);
  });

  afterAll(async () => {
    await queryClient.end();
    await redisClient.quit();
  });

  it('The Happy Path (Sign & Verify)', async () => {
    const payload = { userId: 'user_123', role: 'admin' };
    await keyService.generateKey('active');
    const token = await tokenService.signAccessToken(payload);
    expect(token).toBeDefined();
    const verified = await tokenService.verifyToken(token);
    expect(verified.userId).toBe(payload.userId);
  });

  it('The Rotation Survival (The Critical Test)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);

    await keyService.generateKey('active');

    const aliceToken = await tokenService.signAccessToken(
      { userId: 'alice' },
      { expiresIn: '60d' },
    );

    vi.setSystemTime(new Date(startTime.getTime() + 31 * 24 * 60 * 60 * 1000));

    await keyService.rotateKeys();

    await redisClient.flushall();

    const verified = await tokenService.verifyToken(aliceToken);
    expect(verified.userId).toBe('alice');

    vi.useRealTimers();
  });

  it('The Retirement (Security Enforcement)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);

    await keyService.generateKey('active');

    const aliceToken = await tokenService.signAccessToken(
      { userId: 'alice' },
      { expiresIn: '90d' },
    );

    const rotation1Time = new Date(startTime.getTime() + 31 * 24 * 60 * 60 * 1000);
    vi.setSystemTime(rotation1Time);
    await keyService.rotateKeys();

    const rotation2Time = new Date(rotation1Time.getTime() + 31 * 24 * 60 * 60 * 1000);
    vi.setSystemTime(rotation2Time);
    await keyService.rotateKeys();

    await redisClient.flushall();

    await expect(tokenService.verifyToken(aliceToken)).rejects.toThrow();

    vi.useRealTimers();
  });
});
```

---

## File: packages\core\src\crypto\key.service.ts

```typescript
import { createPrivateKey, createPublicKey, type JsonWebKey, type KeyObject } from 'node:crypto';
import { KeyAlgorithm, KeyStatus, KMS_CONFIG } from '@axiom/config';
import type { KeyRepository, UnitOfWork } from '@axiom/database';
import { BaseError, logger } from '@axiom/utils';
import { exportJWK, generateKeyPair, type JWK } from 'jose';
import type { RedisService } from '@/infrastructure/redis/services/redis.service';
import { CacheKeys } from '@/infrastructure/redis/utils/keys';

export class KeyService {
  constructor(
    private readonly repo: KeyRepository,
    private readonly redis: RedisService,
  ) {}

  async generateKey(status: 'active' | 'standby' | 'retired' = 'active'): Promise<void> {
    const { privateKey, publicKey } = await generateKeyPair(KeyAlgorithm.EdDSA, {
      extractable: true,
    });
    const kid = crypto.randomUUID();

    const privateJwk = await exportJWK(privateKey);
    const publicJwk = await exportJWK(publicKey);

    privateJwk.kid = kid;
    publicJwk.kid = kid;

    await this.repo.create({
      id: kid,
      publicKey: JSON.stringify(publicJwk),
      privateKey: JSON.stringify(privateJwk),
      algorithm: KeyAlgorithm.EdDSA,
      status,

      createdAt: new Date(),
    });
  }

  async getPrivateKey(kid?: string): Promise<{ key: KeyObject; kid: string }> {
    const cacheKey = kid ? CacheKeys.kms.privateKey(kid) : CacheKeys.kms.activePrivateKey();

    let cached: string | null = null;

    try {
      cached = await this.redis.get(cacheKey);
    } catch (error) {
      logger.error(`Redis DB Error ${JSON.stringify(error)}`);
    }

    if (cached) {
      const parsed = JSON.parse(cached) as JWK;
      return {
        key: createPrivateKey({ key: parsed as JsonWebKey, format: 'jwk' }),
        kid: parsed.kid as string,
      };
    }

    const record = kid ? await this.repo.findById(kid) : await this.repo.findActiveKey();

    if (!record) {
      throw new BaseError(`KeyService: No key found (${kid || 'active'})`);
    }

    await this.redis.set(cacheKey, record.privateKey, KMS_CONFIG.CACHE_TTL.PRIVATE_KEY);

    const jwk = JSON.parse(record.privateKey) as JWK;

    return {
      key: createPrivateKey({ key: jwk as JsonWebKey, format: 'jwk' }),
      kid: record.id,
    };
  }

  async getPublicKey(kid: string): Promise<KeyObject> {
    const cacheKey = CacheKeys.kms.publicKey(kid);

    const cached = await this.redis.get(cacheKey);

    if (cached) {
      return createPublicKey({
        key: JSON.parse(cached) as JsonWebKey,
        format: 'jwk',
      });
    }

    const record = await this.repo.findById(kid);
    if (!record) throw new BaseError('Public key not found');

    await this.redis.set(cacheKey, record.publicKey, KMS_CONFIG.CACHE_TTL.PUBLIC_KEY);
    return createPublicKey({
      key: JSON.parse(record.publicKey) as JsonWebKey,
      format: 'jwk',
    });
  }

  async getJwks() {
    const cacheKey = CacheKeys.kms.jwks();
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const publicKeys = await this.repo.findAllPublicKeys();
    const jwks = { keys: publicKeys.map((pk) => JSON.parse(pk)) };

    await this.redis.set(cacheKey, JSON.stringify(jwks), KMS_CONFIG.CACHE_TTL.JWKS);
    return jwks;
  }

  async rotateKeys() {
    const activeKey = await this.repo.findActiveKey();
    if (!activeKey) {
      await this.generateKey(KeyStatus.ACTIVE);
      return;
    }

    const diffDays = (Date.now() - new Date(activeKey.createdAt).getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays < KMS_CONFIG.ROTATION_INTERVAL_DAYS) return false;

    const { privateKey, publicKey } = await generateKeyPair(KeyAlgorithm.EdDSA, {
      extractable: true,
    });
    const kid = crypto.randomUUID();

    const privateJwk = await exportJWK(privateKey);
    const publicJwk = await exportJWK(publicKey);

    privateJwk.kid = kid;
    publicJwk.kid = kid;

    await (this.repo as KeyRepository & { unitOfWork: UnitOfWork }).rotateKey(
      {
        id: kid,
        publicKey: JSON.stringify(publicJwk),
        privateKey: JSON.stringify(privateJwk),
        algorithm: KeyAlgorithm.EdDSA,
        status: 'active',
        createdAt: new Date(),
      },
      activeKey.id,
    );

    await this.redis.del(CacheKeys.kms.activePrivateKey());
    await this.redis.del(CacheKeys.kms.jwks());
  }
}
```

---

## File: packages\core\src\crypto\token.service.ts

```typescript
import { BaseError } from '@axiom/utils';
import { base64url } from 'jose';
import { V4 } from 'paseto';
import type { KeyService } from './key.service';

export class TokenService {
  issuer = 'axiom-auth';
  audience = 'axiom-apps';

  constructor(private readonly keyService: KeyService) {}

  async signAccessToken(
    payload: Record<string, unknown>,
    options?: { expiresIn?: string },
  ): Promise<string> {
    const { key, kid } = await this.keyService.getPrivateKey();

    const token = await V4.sign(payload, key as never, {
      expiresIn: options?.expiresIn ?? '15m',
      issuer: this.issuer,
      audience: this.audience,
      footer: { kid },
    });

    return token;
  }

  async verifyToken(token: string): Promise<Record<string, unknown>> {
    const parts = token.split('.');

    if (parts.length !== 4) {
      throw new BaseError('Invalid Token');
    }

    const footer = parts[3];

    let kid: string;
    try {
      const decoded = new TextDecoder().decode(base64url.decode(footer));
      const parsed = JSON.parse(decoded);
      kid = parsed.kid;

      if (!kid) {
        throw new BaseError('Invalid Token');
      }
    } catch {
      throw new BaseError('Invalid Token');
    }

    const publicKey = await this.keyService.getPublicKey(kid);

    const payload = await V4.verify(token, publicKey as never, {
      issuer: this.issuer,
      audience: this.audience,
      clockTolerance: '1m',
    });

    return payload;
  }
}
```

---

## File: packages\core\src\infrastructure\redis\cache.test.ts

```typescript
import { env } from '@axiom/utils';
import Redis from 'ioredis';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { IoRedisAdapter } from '@/infrastructure/redis/adapters/ioredis.adapter';
import { Cacheable } from '@/infrastructure/redis/decorators/cache.decorator';
import { RedisService } from '@/infrastructure/redis/services/redis.service';

let redisClient: Redis;
let redisService: RedisService;

beforeAll(() => {
  redisClient = new Redis(env.REDIS_URL);
  redisService = new RedisService(new IoRedisAdapter(redisClient));
});

afterAll(async () => {
  await redisService.quit();
});

let callCount = 0;

class TestService {
  redis: RedisService;

  constructor(redis: RedisService) {
    this.redis = redis;
  }

  @Cacheable(60)
  async getData(id: string) {
    callCount++;
    await new Promise((resolve) => setTimeout(resolve, 200));
    return `data-for-id-${id}`;
  }
}

describe('Redis Cache Testing', async () => {
  it('Test Cache Stampede Prevention', async () => {
    const service = new TestService(redisService);

    const promises = Array.from({ length: 10 }, () => service.getData('123'));
    const results = await Promise.all(promises);
    expect(results).toEqual(Array(10).fill('data-for-id-123'));
    expect(callCount).toEqual(1);
  });
});
```

---

## File: packages\core\src\infrastructure\redis\adapters\ioredis.adapter.ts

```typescript
/** biome-ignore-all lint/suspicious/noExplicitAny: It's ok to use in here Any Keyword */
import type Redis from 'ioredis';
import type { AxiomRedisAdapter } from '@/infrastructure/redis/services/redis.service';

export class IoRedisAdapter implements AxiomRedisAdapter {
  constructor(private readonly client: Redis) {}

  async get(key: string) {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttl?: number) {
    if (ttl) await this.client.set(key, value, 'EX', ttl);
    else await this.client.set(key, value);
  }

  async del(key: string) {
    return this.client.del(key);
  }

  async eval(script: string, keys: string[], args: (string | number)[]) {
    return this.client.eval(script, keys.length, ...keys, ...args);
  }

  async xadd(key: string, id: string, fields: Record<string, string>) {
    const args = Object.entries(fields).flat();
    return this.client.xadd(key, id, ...args) as Promise<string>;
  }

  async xreadgroup(group: string, consumer: string, key: string, id: string) {
    return this.client.xreadgroup(
      'GROUP',
      group,
      consumer,
      'COUNT',
      1,
      'BLOCK',
      2000,
      'STREAMS',
      key,
      id,
    ) as any;
  }

  async xack(key: string, group: string, id: string) {
    await this.client.xack(key, group, id);
  }

  async xgroupCreate(key: string, group: string) {
    try {
      await this.client.xgroup('CREATE', key, group, '0', 'MKSTREAM');
    } catch (e: any) {
      if (!e.message.includes('BUSYGROUP')) throw e;
    }
  }

  async xlen(key: string) {
    return this.client.xlen(key);
  }

  async quit() {
    await this.client.quit();
  }
}
```

---

## File: packages\core\src\infrastructure\redis\adapters\upstash.adapter.ts

```typescript
/** biome-ignore-all lint/suspicious/noExplicitAny: Required for generic Redis adapter */
import type { Redis } from '@upstash/redis';
import type { AxiomRedisAdapter } from '../services/redis.service';

export class UpstashAdapter implements AxiomRedisAdapter {
  constructor(private readonly client: Redis) {}

  async get(key: string) {
    const res = await this.client.get(key);
    return typeof res === 'object' && res !== null ? JSON.stringify(res) : (res as string | null);
  }

  async set(key: string, value: string, ttl?: number) {
    if (ttl) {
      await this.client.set(key, value, { ex: ttl });
    } else {
      await this.client.set(key, value);
    }
  }

  async del(key: string) {
    return this.client.del(key);
  }

  async eval(script: string, keys: string[], args: (string | number)[]) {
    return this.client.eval(script, keys, args);
  }

  async xadd(key: string, id: string, fields: Record<string, unknown>) {
    return this.client.xadd(key, id, fields);
  }

  async xreadgroup(group: string, consumer: string, key: string, id: string) {
    return this.client.xreadgroup(group, consumer, key, id, {
      count: 1,
    }) as Promise<unknown[]>;
  }

  async xack(key: string, group: string, id: string) {
    await this.client.xack(key, group, id);
  }

  async xgroupCreate(key: string, group: string) {
    try {
      await this.client.xgroup(key, {
        type: 'CREATE',
        group: group,
        id: '0',
        // biome-ignore lint/style/useNamingConvention: default given
        options: { MKSTREAM: true },
      });
    } catch (e: any) {
      if (e?.message?.includes('BUSYGROUP')) return;
      throw e;
    }
  }

  async xlen(key: string) {
    return this.client.xlen(key);
  }

  async quit() {
    /* Upstash is stateless (HTTP) */
  }
}
```

---

## File: packages\core\src\infrastructure\redis\decorators\cache.decorator.ts

```typescript
import type { RedisService } from '@/infrastructure/redis/services/redis.service';

export const Cacheable = (ttlSeconds: number, keyPrefix?: string) => {
  const pendingRequests = new Map<string, Promise<unknown>>();

  return (
    // biome-ignore lint/suspicious/noExplicitAny: Decorator target is the class prototype
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) => {
    const originalMethod = descriptor.value;

    descriptor.value = async function (this: { redis: RedisService }, ...args: unknown[]) {
      const className = target.constructor.name;
      const argsHash = JSON.stringify(args);
      const prefix = keyPrefix || 'cache';
      const key = `${prefix}:${className}:${propertyKey}:${argsHash}`;

      if (!this.redis) {
        return originalMethod.apply(this, args);
      }

      try {
        const cached = await this.redis.get(key);
        if (cached !== null) {
          return JSON.parse(cached);
        }
      } catch {
        // If Redis is unavailable, we silently fail and proceed to the original method execution.
      }

      const inFlight = pendingRequests.get(key);
      if (inFlight) {
        return inFlight;
      }

      const executionPromise = (async () => {
        try {
          const result = await originalMethod.apply(this, args);

          if (result !== undefined) {
            await this.redis.set(key, JSON.stringify(result), ttlSeconds);
          }

          return result;
        } finally {
          pendingRequests.delete(key);
        }
      })();

      pendingRequests.set(key, executionPromise);

      return executionPromise;
    };

    return descriptor;
  };
};
```

---

## File: packages\core\src\infrastructure\redis\messaging\stream.consumer.ts

```typescript
import { logger } from '@axiom/utils';
import type { RedisService } from '@/infrastructure/redis/services/redis.service';

export interface StreamHandler {
  handle(eventName: string, payload: unknown, messageId: string): Promise<void>;
}

export class StreamConsumer {
  private readonly redis: RedisService;
  private readonly streamKey: string;
  private readonly groupName: string;
  private readonly consumerName: string;
  private readonly handler: StreamHandler;

  constructor(
    redis: RedisService,
    streamKey: string,
    groupName: string,
    consumerName: string,
    handler: StreamHandler,
  ) {
    this.redis = redis;
    this.streamKey = streamKey;
    this.groupName = groupName;
    this.consumerName = consumerName;
    this.handler = handler;
  }

  async init(): Promise<void> {
    try {
      await this.redis.client.xgroupCreate(this.streamKey, this.groupName);
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (!error.message.includes('BUSYGROUP')) throw error;
      }
    }
  }

  async process(): Promise<void> {
    const res = (await this.redis.client.xreadgroup(
      this.groupName,
      this.consumerName,
      this.streamKey,
      '>',
    )) as [string, [string, string[]][]][] | null;

    if (!res || res.length === 0) return;
    const streamMessages = res[0][1];

    for (const [messageId, rawFields] of streamMessages) {
      const messageData = this.parseMessage(rawFields);

      if (!messageData.data || !messageData.name) {
        logger.warn(`Malformed message in stream ${this.streamKey}: ${messageId}`);
        await this.ack(messageId);
        continue;
      }

      try {
        await this.handler.handle(messageData.name, JSON.parse(messageData.data), messageId);
        await this.ack(messageId);
      } catch (err) {
        logger.error({ err }, `Failed to process message ${messageId}`);
      }
    }
  }

  private async ack(messageId: string): Promise<void> {
    await this.redis.client.xack(this.streamKey, this.groupName, messageId);
  }

  private parseMessage(data: string[]): { [key: string]: string } {
    const obj: { [key: string]: string } = {};

    for (let i = 0; i <= data.length; i += 2) {
      const key = data[i];
      const value = data[i + 1];

      if (key !== undefined && value !== undefined) {
        obj[key] = value;
      }
    }
    return obj;
  }
}
```

---

## File: packages\core\src\infrastructure\redis\messaging\stream.producer.ts

```typescript
/** biome-ignore-all lint/security/noSecrets: These are not Secrets */
import type { RedisService } from '@/infrastructure/redis/services/redis.service';

export class StreamProducer {
  constructor(private readonly redisService: RedisService) {}

  async publish<T extends object>(
    streamKey: string,
    eventName: string,
    payload: T,
  ): Promise<string> {
    if (!streamKey || streamKey.trim().length === 0) {
      throw new Error('StreamProducer.publish: streamKey cannot be empty');
    }

    if (!eventName || eventName.trim().length === 0) {
      throw new Error('StreamProducer.publish: eventName cannot be empty');
    }

    let serializedData: string;
    try {
      serializedData = JSON.stringify(payload);
    } catch (error) {
      throw new Error(
        `StreamProducer.publish: Failed to serialize payload: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    try {
      const messageId = await this.redisService.client.xadd(streamKey, '*', {
        name: eventName,
        data: serializedData,
      });

      if (!messageId) {
        throw new Error('Redis xadd returned null');
      }

      return messageId;
    } catch (error) {
      throw new Error(
        `StreamProducer.publish: Failed to publish to stream '${streamKey}': ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
```

---

## File: packages\core\src\infrastructure\redis\messaging\stream.test.ts

```typescript
import { env } from '@axiom/utils';
import Redis from 'ioredis';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { IoRedisAdapter } from '@/infrastructure/redis/adapters/ioredis.adapter';
import { StreamConsumer } from '@/infrastructure/redis/messaging/stream.consumer';
import { StreamProducer } from '@/infrastructure/redis/messaging/stream.producer';
import { RedisService } from '@/infrastructure/redis/services/redis.service';

let redisClient: Redis;
let redisService: RedisService;

beforeAll(() => {
  redisClient = new Redis(env.REDIS_URL);
  redisService = new RedisService(new IoRedisAdapter(redisClient));
});

afterAll(async () => {
  await redisService.quit();
});

describe('Redis Stream Testing', async () => {
  it('should process events published before the consumer started', async () => {
    const streamKey = 'test:stream:durability';
    const groupName = 'test:group:durability';

    const streamProducer = new StreamProducer(redisService);

    await streamProducer.publish(streamKey, 'TEST_EVENT', { id: 123 });

    const redisResponse = await redisService.client.xlen(streamKey);

    expect(redisResponse).toBeGreaterThan(0);

    let receivedPayload: any;

    const handler = {
      async handle(_eventName: string, payload: unknown, _messageId: string) {
        receivedPayload = payload;
      },
    };

    const consumer = new StreamConsumer(
      redisService,
      streamKey,
      groupName,
      'test-worker-1',
      handler,
    );

    await consumer.init();
    await consumer.process();

    expect(receivedPayload).toEqual({ id: 123 });
  });
});
```

---

## File: packages\core\src\infrastructure\redis\services\rate-limit.service.ts

```typescript
import { randomUUID } from 'node:crypto';
import type { RedisService } from '@/infrastructure/redis/services/redis.service';
import { SLIDING_WINDOW_LUA } from '@/infrastructure/redis/utils/scripts';

export class RateLimitService {
  readonly redisService: RedisService;
  constructor(redisService: RedisService) {
    this.redisService = redisService;
  }

  async checkLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
    const windowMs: number = windowSeconds * 1000;
    const now = Date.now();
    const memberId: string = randomUUID();

    const result = await this.redisService.client.eval(
      SLIDING_WINDOW_LUA,
      [key],
      [limit.toString(), windowMs.toString(), now.toString(), memberId],
    );

    return result === 1;
  }
}
```

---

## File: packages\core\src\infrastructure\redis\services\redis.service.ts

```typescript
/** biome-ignore-all lint/suspicious/noExplicitAny: Allowing Any Type for Redis interface */
import { logger } from '@axiom/utils';

export interface AxiomRedisAdapter {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttl?: number): Promise<void>;
  del(key: string): Promise<number>;

  eval(script: string, keys: string[], args: (string | number)[]): Promise<any>;

  xadd(key: string, id: string, fields: Record<string, string>): Promise<string>;
  xreadgroup(group: string, consumer: string, key: string, id: string): Promise<any[]>;
  xack(key: string, group: string, id: string): Promise<void>;
  xgroupCreate(key: string, group: string): Promise<void>;
  xlen(key: string): Promise<number>;

  quit(): Promise<void>;
}

export class RedisService {
  constructor(private readonly adapter: AxiomRedisAdapter) {
    logger.debug(`[Redis] Service initialized via adapter.`);
  }

  async get(key: string) {
    return this.adapter.get(key);
  }
  async set(key: string, value: string, ttl?: number) {
    return this.adapter.set(key, value, ttl);
  }
  async del(key: string) {
    return this.adapter.del(key);
  }

  get client() {
    return this.adapter;
  }

  async quit() {
    return this.adapter.quit();
  }
}
```

---

## File: packages\core\src\infrastructure\redis\utils\keys.ts

```typescript
export const CacheKeys = {
  kms: {
    root: () => {
      return 'kms';
    },
    privateKey: (kid: string) => {
      return `kms:private:${kid}`;
    },
    activePrivateKey: () => {
      return 'kms:private:active';
    },
    publicKey: (kid: string) => {
      return `kms:public:${kid}`;
    },
    jwks: () => {
      return 'kms:jwks';
    },
  },
  auth: {
    session: (sessionId: string) => {
      return `auth:session:${sessionId}`;
    },
  },
  rateLimit: {
    session: (ip: string) => {
      return `auth:ratelimit:${ip}`;
    },
  },
} as const;
```

---

## File: packages\core\src\infrastructure\redis\utils\scripts.ts

```typescript
export const SLIDING_WINDOW_LUA = `
  local key = KEYS[1]
  local limit = tonumber(ARGV[1])
  local windowMs = tonumber(ARGV[2])
  local now = tonumber(ARGV[3])
  local memberId = ARGV[4]

  local clearBefore = now - windowMs

  redis.call('ZREMRANGEBYSCORE', key, 0, clearBefore)
  local count = redis.call('ZCARD', key)

  if count < limit then
    redis.call('ZADD', key, now, memberId)
    redis.call('PEXPIRE', key, windowMs + 1000)
    return 1 -- Success (True)
  else
    return 0 -- Blocked (False)
  end
`;
```

---

## File: packages\database\drizzle.config.ts

```typescript
import { env, loadEnv } from '@axiom/utils';
import { defineConfig } from 'drizzle-kit';

loadEnv();

const databaseUrl = env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set in your environment variables.');
}

export default defineConfig({
  schema: './src/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: databaseUrl,
  },
});
```

---

## File: packages\database\package.json

```json
{
  "name": "@axiom/database",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "drizzle-orm": "^0.38.3",
    "postgres": "^3.4.5",
    "@axiom/utils": "workspace:*"
  },
  "devDependencies": {
    "drizzle-kit": "^0.30.1",
    "typescript": "^5.7.3"
  }
}
```

---

## File: packages\database\tsconfig.json

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "baseUrl": ".",
    "rootDir": "src",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## File: packages\database\drizzle\0000_friendly_smasher.sql

```sql
CREATE TABLE "identities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"provider" varchar(50) NOT NULL,
	"provider_id" text NOT NULL,
	"password_hash" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"last_sign_in_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "tenants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tenants_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"email" text NOT NULL,
	"name" text,
	"role" varchar(50) DEFAULT 'member' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "identities" ADD CONSTRAINT "identities_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "identities_provider_idx" ON "identities" USING btree ("provider","provider_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_tenant_email_idx" ON "users" USING btree ("tenant_id","email");
```

---

## File: packages\database\drizzle\0001_typical_boomer.sql

```sql
CREATE TABLE "keys" (
	"id" text PRIMARY KEY NOT NULL,
	"public_key" text NOT NULL,
	"private_key" text NOT NULL,
	"algorithm" text DEFAULT 'EdDSA' NOT NULL,
	"status" varchar(20) DEFAULT 'active' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp
);
```

---

## File: packages\database\drizzle\meta\_journal.json

```json
{
  "version": "7",
  "dialect": "postgresql",
  "entries": [
    {
      "idx": 0,
      "version": "7",
      "when": 1769355907515,
      "tag": "0000_friendly_smasher",
      "breakpoints": true
    },
    {
      "idx": 1,
      "version": "7",
      "when": 1770011479712,
      "tag": "0001_typical_boomer",
      "breakpoints": true
    }
  ]
}
```

---

## File: packages\database\drizzle\meta\0000_snapshot.json

```json
{
  "id": "8040f43c-3970-473b-9e95-1e2a765a4446",
  "prevId": "00000000-0000-0000-0000-000000000000",
  "version": "7",
  "dialect": "postgresql",
  "tables": {
    "public.identities": {
      "name": "identities",
      "schema": "",
      "columns": {
        "id": {
          "name": "id",
          "type": "uuid",
          "primaryKey": true,
          "notNull": true,
          "default": "gen_random_uuid()"
        },
        "user_id": {
          "name": "user_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "provider": {
          "name": "provider",
          "type": "varchar(50)",
          "primaryKey": false,
          "notNull": true
        },
        "provider_id": {
          "name": "provider_id",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "password_hash": {
          "name": "password_hash",
          "type": "text",
          "primaryKey": false,
          "notNull": false
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        },
        "last_sign_in_at": {
          "name": "last_sign_in_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false
        }
      },
      "indexes": {
        "identities_provider_idx": {
          "name": "identities_provider_idx",
          "columns": [
            {
              "expression": "provider",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            },
            {
              "expression": "provider_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": true,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "identities_user_id_users_id_fk": {
          "name": "identities_user_id_users_id_fk",
          "tableFrom": "identities",
          "tableTo": "users",
          "columnsFrom": ["user_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        }
      },
      "compositePrimaryKeys": {},
      "uniqueConstraints": {},
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    },
    "public.tenants": {
      "name": "tenants",
      "schema": "",
      "columns": {
        "id": {
          "name": "id",
          "type": "uuid",
          "primaryKey": true,
          "notNull": true,
          "default": "gen_random_uuid()"
        },
        "name": {
          "name": "name",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "slug": {
          "name": "slug",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        },
        "updated_at": {
          "name": "updated_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {},
      "foreignKeys": {},
      "compositePrimaryKeys": {},
      "uniqueConstraints": {
        "tenants_slug_unique": {
          "name": "tenants_slug_unique",
          "nullsNotDistinct": false,
          "columns": ["slug"]
        }
      },
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    },
    "public.users": {
      "name": "users",
      "schema": "",
      "columns": {
        "id": {
          "name": "id",
          "type": "uuid",
          "primaryKey": true,
          "notNull": true,
          "default": "gen_random_uuid()"
        },
        "tenant_id": {
          "name": "tenant_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "email": {
          "name": "email",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "name": {
          "name": "name",
          "type": "text",
          "primaryKey": false,
          "notNull": false
        },
        "role": {
          "name": "role",
          "type": "varchar(50)",
          "primaryKey": false,
          "notNull": true,
          "default": "'member'"
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        },
        "updated_at": {
          "name": "updated_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {
        "users_tenant_email_idx": {
          "name": "users_tenant_email_idx",
          "columns": [
            {
              "expression": "tenant_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            },
            {
              "expression": "email",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": true,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "users_tenant_id_tenants_id_fk": {
          "name": "users_tenant_id_tenants_id_fk",
          "tableFrom": "users",
          "tableTo": "tenants",
          "columnsFrom": ["tenant_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        }
      },
      "compositePrimaryKeys": {},
      "uniqueConstraints": {},
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    }
  },
  "enums": {},
  "schemas": {},
  "sequences": {},
  "roles": {},
  "policies": {},
  "views": {},
  "_meta": {
    "columns": {},
    "schemas": {},
    "tables": {}
  }
}
```

---

## File: packages\database\drizzle\meta\0001_snapshot.json

```json
{
  "id": "4261e58e-da82-4064-90a9-3cb75d844d14",
  "prevId": "8040f43c-3970-473b-9e95-1e2a765a4446",
  "version": "7",
  "dialect": "postgresql",
  "tables": {
    "public.identities": {
      "name": "identities",
      "schema": "",
      "columns": {
        "id": {
          "name": "id",
          "type": "uuid",
          "primaryKey": true,
          "notNull": true,
          "default": "gen_random_uuid()"
        },
        "user_id": {
          "name": "user_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "provider": {
          "name": "provider",
          "type": "varchar(50)",
          "primaryKey": false,
          "notNull": true
        },
        "provider_id": {
          "name": "provider_id",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "password_hash": {
          "name": "password_hash",
          "type": "text",
          "primaryKey": false,
          "notNull": false
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        },
        "last_sign_in_at": {
          "name": "last_sign_in_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false
        }
      },
      "indexes": {
        "identities_provider_idx": {
          "name": "identities_provider_idx",
          "columns": [
            {
              "expression": "provider",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            },
            {
              "expression": "provider_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": true,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "identities_user_id_users_id_fk": {
          "name": "identities_user_id_users_id_fk",
          "tableFrom": "identities",
          "tableTo": "users",
          "columnsFrom": ["user_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        }
      },
      "compositePrimaryKeys": {},
      "uniqueConstraints": {},
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    },
    "public.keys": {
      "name": "keys",
      "schema": "",
      "columns": {
        "id": {
          "name": "id",
          "type": "text",
          "primaryKey": true,
          "notNull": true
        },
        "public_key": {
          "name": "public_key",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "private_key": {
          "name": "private_key",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "algorithm": {
          "name": "algorithm",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "default": "'EdDSA'"
        },
        "status": {
          "name": "status",
          "type": "varchar(20)",
          "primaryKey": false,
          "notNull": true,
          "default": "'active'"
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        },
        "expires_at": {
          "name": "expires_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false
        }
      },
      "indexes": {},
      "foreignKeys": {},
      "compositePrimaryKeys": {},
      "uniqueConstraints": {},
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    },
    "public.tenants": {
      "name": "tenants",
      "schema": "",
      "columns": {
        "id": {
          "name": "id",
          "type": "uuid",
          "primaryKey": true,
          "notNull": true,
          "default": "gen_random_uuid()"
        },
        "name": {
          "name": "name",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "slug": {
          "name": "slug",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        },
        "updated_at": {
          "name": "updated_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {},
      "foreignKeys": {},
      "compositePrimaryKeys": {},
      "uniqueConstraints": {
        "tenants_slug_unique": {
          "name": "tenants_slug_unique",
          "nullsNotDistinct": false,
          "columns": ["slug"]
        }
      },
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    },
    "public.users": {
      "name": "users",
      "schema": "",
      "columns": {
        "id": {
          "name": "id",
          "type": "uuid",
          "primaryKey": true,
          "notNull": true,
          "default": "gen_random_uuid()"
        },
        "tenant_id": {
          "name": "tenant_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "email": {
          "name": "email",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "name": {
          "name": "name",
          "type": "text",
          "primaryKey": false,
          "notNull": false
        },
        "role": {
          "name": "role",
          "type": "varchar(50)",
          "primaryKey": false,
          "notNull": true,
          "default": "'member'"
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        },
        "updated_at": {
          "name": "updated_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {
        "users_tenant_email_idx": {
          "name": "users_tenant_email_idx",
          "columns": [
            {
              "expression": "tenant_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            },
            {
              "expression": "email",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": true,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "users_tenant_id_tenants_id_fk": {
          "name": "users_tenant_id_tenants_id_fk",
          "tableFrom": "users",
          "tableTo": "tenants",
          "columnsFrom": ["tenant_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        }
      },
      "compositePrimaryKeys": {},
      "uniqueConstraints": {},
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    }
  },
  "enums": {},
  "schemas": {},
  "sequences": {},
  "roles": {},
  "policies": {},
  "views": {},
  "_meta": {
    "columns": {},
    "schemas": {},
    "tables": {}
  }
}
```

---

## File: packages\database\src\index.ts

```typescript
export * from './repositories/key.repository';
export * from './schema';
export * from './tenant-access';
export * from './unit-of-work';
```

---

## File: packages\database\src\schema.ts

```typescript
import { relations } from 'drizzle-orm';
import * as pg from 'drizzle-orm/pg-core';

// -----------------------------------------------------------------------------
// Tenants (The Container)
// -----------------------------------------------------------------------------
export const tenants = pg.pgTable('tenants', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  name: pg.text('name').notNull(),
  slug: pg.text('slug').notNull().unique(),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
});

// -----------------------------------------------------------------------------
// Users (The Entity)
// -----------------------------------------------------------------------------
export const users = pg.pgTable(
  'users',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    email: pg.text('email').notNull(),
    name: pg.text('name'),
    role: pg.varchar('role', { length: 50 }).notNull().default('member'),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [pg.uniqueIndex('users_tenant_email_idx').on(table.tenantId, table.email)],
);

// -----------------------------------------------------------------------------
// Identities (The Credentials)
// -----------------------------------------------------------------------------
export const identities = pg.pgTable(
  'identities',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    userId: pg
      .uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    provider: pg.varchar('provider', { length: 50 }).notNull(),
    providerId: pg.text('provider_id').notNull(),
    passwordHash: pg.text('password_hash'),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    lastSignInAt: pg.timestamp('last_sign_in_at'),
  },
  (table) => [pg.uniqueIndex('identities_provider_idx').on(table.provider, table.providerId)],
);

// -----------------------------------------------------------------------------
// Relations
// -----------------------------------------------------------------------------
export const usersRelations = relations(users, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [users.tenantId],
    references: [tenants.id],
  }),
  identities: many(identities),
}));

export const identitiesRelations = relations(identities, ({ one }) => ({
  user: one(users, {
    fields: [identities.userId],
    references: [users.id],
  }),
}));

// -----------------------------------------------------------------------------
// KMS Management
// -----------------------------------------------------------------------------

export const keys = pg.pgTable('keys', {
  id: pg.text('id').primaryKey(),
  publicKey: pg.text('public_key').notNull(),
  privateKey: pg.text('private_key').notNull(),
  algorithm: pg.text('algorithm').notNull().default('EdDSA'),
  status: pg.varchar('status', { length: 20 }).notNull().default('active'),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  expiresAt: pg.timestamp('expires_at'),
});
```

---

## File: packages\database\src\tenant-access.test.ts

```typescript
import { env } from '@axiom/utils';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import * as schema from '@/schema';
import { tenants, users } from '@/schema';
import { TenantScope } from '@/tenant-access';

describe('Tenant Isolation Layer', () => {
  const connectionString = env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is missing');

  const client = postgres(connectionString);

  const db = drizzle(client, { schema });

  let tenantIdA: string;
  let tenantIdB: string;

  beforeEach(async () => {
    await db.delete(users);
    await db.delete(tenants);

    const [tA] = await db.insert(tenants).values({ name: 'Alpha Corp', slug: 'alpha' }).returning();
    const [tB] = await db.insert(tenants).values({ name: 'Beta Corp', slug: 'beta' }).returning();

    tenantIdA = tA.id;
    tenantIdB = tB.id;

    await db.insert(users).values({ tenantId: tenantIdA, email: 'alice@alpha.com' });
    await db.insert(users).values({ tenantId: tenantIdB, email: 'bob@beta.com' });
  });

  afterAll(async () => {
    await client.end();
  });

  it('should only return users belonging to the scoped tenant', async () => {
    const scope = new TenantScope(db, tenantIdA);
    const results = await scope.getUsers();

    expect(results).toHaveLength(1);
    expect(results[0].email).toBe('alice@alpha.com');
  });

  it('should not find a user from another tenant by email', async () => {
    const scope = new TenantScope(db, tenantIdA);
    const user = await scope.findUserByEmail('bob@beta.com');

    expect(user).toBeUndefined();
  });

  it('should override tenantId on creation, ignoring malicious input', async () => {
    const scope = new TenantScope(db, tenantIdA);

    const baseInput = {
      email: 'hacker@alpha.com',
      name: 'Hacker',
    };

    const maliciousInput = {
      ...baseInput,
      tenantId: tenantIdB,
    };

    const [newUser] = await scope.createUser(maliciousInput as any);

    expect(newUser.tenantId).toBe(tenantIdA);
    expect(newUser.tenantId).not.toBe(tenantIdB);
  });
});
```

---

## File: packages\database\src\tenant-access.ts

```typescript
import * as orm from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from '@/schema';
import { users } from '@/schema';

export class TenantScope {
  private postCommitHooks: Array<() => Promise<void>> = [];

  constructor(
    public readonly db: PostgresJsDatabase<typeof schema>,
    private readonly tenantId: string,
  ) {}

  public addPostCommitHook(fn: () => Promise<void>) {
    this.postCommitHooks.push(fn);
  }

  public getHooks() {
    return this.postCommitHooks;
  }

  async getUsers() {
    return this.db.select().from(users).where(orm.eq(users.tenantId, this.tenantId));
  }

  async findUserByEmail(email: string) {
    return this.db.query.users.findFirst({
      where: orm.and(orm.eq(users.tenantId, this.tenantId), orm.eq(users.email, email)),
      with: {
        identities: true,
      },
    });
  }

  async createUser(
    data: Omit<typeof users.$inferInsert, 'id' | 'tenantId' | 'createdAt' | 'updatedAt'>,
  ) {
    return this.db
      .insert(users)
      .values({
        ...data,
        tenantId: this.tenantId,
      })
      .returning();
  }
}
```

---

## File: packages\database\src\unit-of-work.ts

```typescript
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from '@/schema';
import { TenantScope } from '@/tenant-access';

export class UnitOfWork {
  private db: PostgresJsDatabase<typeof schema>;
  private tenantId: string;

  constructor(db: PostgresJsDatabase<typeof schema>, tenantId = 'system') {
    this.db = db;
    this.tenantId = tenantId;
  }

  async execute<T>(callback: (scope: TenantScope) => Promise<T>): Promise<T> {
    let usedScope: TenantScope | undefined;

    const result = await this.db.transaction(async (tx) => {
      const scope = new TenantScope(tx, this.tenantId);

      usedScope = scope;

      return await callback(scope);
    });

    if (usedScope) {
      const hooks = usedScope.getHooks();
      if (hooks.length > 0) {
        await Promise.allSettled(hooks.map((hook) => hook()));
      }
    }

    return result;
  }
}
```

---

## File: packages\database\src\repositories\key.repository.ts

```typescript
import { and, desc, eq, or } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from '../schema';
import { keys } from '../schema';
import type { TenantScope } from '../tenant-access';
import type { UnitOfWork } from '../unit-of-work';

export type KeyRecord = typeof keys.$inferSelect;

export class KeyRepository {
  constructor(
    private readonly db: PostgresJsDatabase<typeof schema>,
    protected readonly unitOfWork?: UnitOfWork,
  ) {}

  async create(data: typeof keys.$inferInsert): Promise<void> {
    await this.db.insert(keys).values(data);
  }

  async findById(id: string): Promise<KeyRecord | undefined> {
    const result = await this.db
      .select()
      .from(keys)
      .where(
        and(
          eq(keys.id, id),

          or(eq(keys.status, 'active'), eq(keys.status, 'standby')),
        ),
      )
      .limit(1);
    return result[0];
  }

  async findActiveKey(): Promise<KeyRecord | undefined> {
    const result = await this.db
      .select()
      .from(keys)
      .where(eq(keys.status, 'active'))
      .orderBy(desc(keys.createdAt))
      .limit(1);
    return result[0];
  }

  async findAllPublicKeys(): Promise<string[]> {
    const result = await this.db
      .select({ publicKey: keys.publicKey })
      .from(keys)
      .where(or(eq(keys.status, 'active'), eq(keys.status, 'standby')))
      .orderBy(desc(keys.createdAt));

    return result.map((r) => r.publicKey);
  }

  async updateStatus(id: string, status: 'active' | 'standby' | 'retired'): Promise<KeyRecord> {
    const result = await this.db.update(keys).set({ status }).where(eq(keys.id, id)).returning();

    return result[0];
  }

  async rotateKey(
    this: KeyRepository & { unitOfWork: UnitOfWork },
    data: typeof keys.$inferInsert,
    oldKeyId: string,
  ): Promise<KeyRecord> {
    return await this.unitOfWork.execute(async (scope: TenantScope) => {
      await scope.db.update(keys).set({ status: 'retired' }).where(eq(keys.status, 'standby'));

      await scope.db.update(keys).set({ status: 'standby' }).where(eq(keys.id, oldKeyId));

      return (await scope.db.insert(keys).values(data).returning())[0];
    });
  }
}
```

---

## File: packages\utils\package.json

```json
{
  "name": "@axiom/utils",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "sideEffects": false,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "pino": "^9.6.0",
    "pino-pretty": "^13.1.3",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "@types/node": "^22.10.5",
    "typescript": "^5.7.3"
  }
}
```

---

## File: packages\utils\tsconfig.json

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "baseUrl": ".",
    "rootDir": "src",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## File: packages\utils\src\errors.ts

```typescript
export class BaseError extends Error {
  public readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = this.constructor.name;
    this.cause = cause;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export class ApiError extends BaseError {
  constructor(
    message: string,
    public readonly statusCode: number = 500,
    cause?: unknown,
  ) {
    super(message, cause);
  }
}

export class DatabaseError extends BaseError {}
export class RedisError extends BaseError {}
```

---

## File: packages\utils\src\index.ts

```typescript
export * from './config/env';
export * from './config/env-loader';
export * from './errors';
export * from './logger';
```

---

## File: packages\utils\src\logger.ts

```typescript
import pino, { type LoggerOptions } from 'pino';

const isDev = typeof process !== 'undefined' && process.env?.NODE_ENV === 'development';
const logLevel = (typeof process !== 'undefined' && process.env?.LOG_LEVEL) || 'info';

const options: LoggerOptions = {
  level: logLevel,
  ...(isDev && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:HH:MM:ss',
        ignore: 'pid,hostname',
        levelFirst: true,
      },
    },
  }),
};

export const logger = pino(options);
```

---

## File: packages\utils\src\config\env-loader.ts

```typescript
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';

type Environment = 'development' | 'test' | 'production';

interface EnvLoaderOptions {
  env?: Environment;
  override?: boolean;
}

const ENV_FILE_MAP: Record<Environment, string> = {
  development: '.env',
  test: '.env.test',
  production: '.env.production',
};

const BASE_PATH = '../../../../';

export const detectEnvironment = (): Environment => {
  const nodeEnv = process.env.NODE_ENV?.toLowerCase();

  if (nodeEnv === 'production' || nodeEnv === 'prod') return 'production';
  if (nodeEnv === 'test' || nodeEnv === 'testing') return 'test';
  return 'development';
};

export const loadEnv = (options: EnvLoaderOptions = {}): dotenv.DotenvConfigOutput => {
  const env = options.env ?? detectEnvironment();
  const override = options.override ?? true;
  const isExplicitEnv = options.env !== undefined;

  const envFileName = ENV_FILE_MAP[env];
  const envFilePath = path.resolve(__dirname, BASE_PATH, envFileName);

  if (!fs.existsSync(envFilePath)) {
    if (env === 'test') {
      process.env.NODE_ENV ??= env;
      return { parsed: {} };
    }

    if (isExplicitEnv) {
      throw new Error(`Environment file not found: ${envFilePath}`);
    }

    process.env.NODE_ENV ??= env;
    return { parsed: {} };
  }

  const result = dotenv.config({
    path: envFilePath,
    override,
    debug: false,
    encoding: 'utf8',
    quiet: true,
  });

  if (result.error) {
    throw new Error(`Failed to load ${envFileName}: ${result.error.message}`);
  }

  process.env.NODE_ENV ??= env;

  return result;
};

export const getEnvironment = (): Environment => {
  return detectEnvironment();
};

export const isProduction = (): boolean => {
  return detectEnvironment() === 'production';
};

export const isDevelopment = (): boolean => {
  return detectEnvironment() === 'development';
};

export const isTest = (): boolean => {
  return detectEnvironment() === 'test';
};
```

---

## File: packages\utils\src\config\env.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: ENV NAMES */

import { z } from 'zod';
import { loadEnv } from './env-loader';

loadEnv();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).optional().default('info'),
  DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, {
    message: 'DATABASE_URL must start with postgres:// or postgresql://',
  }),
  REDIS_URL: z.string().regex(/^redis(s)?:\/\//, {
    message: 'REDIS_URL must start with redis:// or rediss://',
  }),
  EDGE_REDIS_URL: z.string().url({
    message: 'EDGE_REDIS_URL must be a valid URL',
  }),
  EDGE_REDIS_TOKEN: z.string().min(1, {
    message: 'EDGE_REDIS_TOKEN is required',
  }),
});

export const env = (() => {
  try {
    return envSchema.parse(process.env);
  } catch (err) {
    (async () => {
      const { logger } = await import('../logger');
      logger.error('Invalid environment variables:');
      if (err instanceof z.ZodError) {
        logger.error(JSON.stringify(err.flatten(), null, 2));
      } else {
        logger.error(err);
      }
    })();
    throw err;
  }
})();
```

---

## File: tests\factories.ts

```typescript
import { faker } from '@faker-js/faker';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
}

export interface User {
  id: string;
  email: string;
  tenantId: string;
  passwordHash: string;
}

const createTenant = (): Tenant => {
  const name = faker.company.name();
  return {
    id: faker.string.uuid(),
    name,
    slug: faker.helpers.slugify(name).toLowerCase(),
  };
};

const createUser = (tenantId: string): User => {
  return {
    id: faker.string.uuid(),
    email: faker.internet.email(),
    tenantId,
    passwordHash: faker.string.alphanumeric(60),
  };
};

export { createTenant, createUser };
```

---

## File: tests\global-setup.ts

```typescript
import { env, loadEnv, logger } from '@axiom/utils';
import { Client } from 'pg';

loadEnv({ env: 'test' });

const setup = async () => {
  logger.info('🔍 Checking Local Test Environment...');

  const dbUrl = env.DATABASE_URL;
  const redisUrl = env.REDIS_URL;

  if (!dbUrl || !redisUrl) {
    throw new Error('❌ Missing DATABASE_URL or REDIS_URL in .env.test');
  }

  if (!dbUrl.includes('test') && !dbUrl.includes('localhost') && !dbUrl.includes('127.0.0.1')) {
    logger.warn('⚠️  WARNING: You are running tests against a non-local database!');
    logger.warn(`   Target: ${dbUrl}`);
  }

  const client = new Client({ connectionString: dbUrl });
  try {
    await client.connect();
    await client.query('SELECT 1');
    await client.end();
    logger.info('✅ Connected to Test Database.');
  } catch (error) {
    logger.error('❌ Could not connect to Test Database.');
    logger.error('   Ensure your .env.test is correct and Postgres is running.');
    throw error;
  }
};

export default setup;
```

---

## File: tests\isolation.spec.ts

```typescript
import { env } from '@axiom/utils';
import Redis from 'ioredis';
import { Pool } from 'pg';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

let pgPool: Pool;
let redis: Redis;

beforeAll(async () => {
  pgPool = new Pool({
    connectionString: env.DATABASE_URL,
  });

  redis = new Redis(env.REDIS_URL as string);
});

afterAll(async () => {
  await pgPool.end();
  await redis.quit();
});

describe('Test Infrastructure Isolation', () => {
  test('Should write to DB', async () => {
    await pgPool.query('CREATE TABLE IF NOT EXISTS test_check (id text)');

    const testId = 'test-value-123';
    await pgPool.query('INSERT INTO test_check (id) VALUES ($1)', [testId]);

    const result = await pgPool.query('SELECT id FROM test_check WHERE id = $1', [testId]);

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].id).toBe(testId);

    await pgPool.query('DROP TABLE test_check');
  });

  test('Should write to Redis', async () => {
    const testKey = 'test-key';
    const testValue = 'test-value-456';

    await redis.set(testKey, testValue);

    const result = await redis.get(testKey);

    expect(result).toBe(testValue);
  });
});
```

---

## File: tests\setup-file.ts

```typescript
import { env, logger } from '@axiom/utils';
import Redis from 'ioredis';
import { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach } from 'vitest';

let pgPool: Pool;
let redis: Redis;

beforeAll(async () => {
  pgPool = new Pool({
    connectionString: env.DATABASE_URL,
  });

  redis = new Redis(env.REDIS_URL as string);

  await pgPool.query('SELECT 1');
  await redis.ping();

  logger.info('Database connections established');
});

beforeEach(async () => {
  await pgPool.query(`
    DO $$ DECLARE
      r RECORD;
    BEGIN
      FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        EXECUTE 'TRUNCATE TABLE ' || quote_ident(r.tablename) || ' CASCADE';
      END LOOP;
    END $$;
  `);

  await redis.flushall();
});

afterAll(async () => {
  if (pgPool) {
    await pgPool.end();
  }

  if (redis) {
    await redis.quit();
  }

  logger.info('Database connections closed');
});
```

---

## File: tests\resilience\kms-resilience.spec.ts

```typescript
/** biome-ignore-all lint/security/noSecrets: Mocking */
import { KeyService } from '@axiom/core';
import type { KeyRepository } from '@axiom/database';
import { describe, expect, it, vi } from 'vitest';

const mockRepo = {
  findActiveKey: vi.fn(),
  findById: vi.fn(),
} as unknown as KeyRepository;

const mockRedis = {
  get: vi.fn(),
  set: vi.fn(),
  del: vi.fn(),
  // biome-ignore lint/suspicious/noExplicitAny: it's okay to use Any Type for This Mock Redis on Vitest.
} as any;

describe('KMS Resilience', () => {
  const service = new KeyService(mockRepo, mockRedis);

  it('should fallback to DB if Redis throws error on GET', async () => {
    mockRedis.get.mockRejectedValue(new Error('Connection Refused'));

    const mockKey = {
      id: 'key_1',
      privateKey: JSON.stringify({
        kid: 'key_1',
        kty: 'OKP',
        crv: 'Ed25519',
        x: '11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo',
        d: 'nWGxne_9WmC6hEr0kuwsxERJxWl7MmkZcDusAxyuf2A',
      }),
      publicKey: JSON.stringify({
        kid: 'key_1',
        kty: 'OKP',
        crv: 'Ed25519',
        x: '11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo',
      }),
    };

    // biome-ignore lint/suspicious/noExplicitAny: it's okay to use Any Type for This Mock Redis on Vitest.
    (mockRepo.findActiveKey as any).mockResolvedValue(mockKey);

    const result = await service.getPrivateKey();

    expect(result.kid).toBe('key_1');
  });
});
```

