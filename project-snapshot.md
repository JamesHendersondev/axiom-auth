# Project Snapshot: C:\Dev\Projects\Axiom
Generated on: 03/21/2026 13:48:48
Git ignore rules: Applied (including nested .gitignore files)
---

---

## File: .dependency-cruiser.js

```javascript
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    /* RULE 1: Edge Runtime Isolation (The "V8 Isolate" Wall) */
    {
      name: 'no-node-core-in-edge',
      comment: 'The Edge Runtime (Cloudflare) cannot use Node.js built-ins like fs, net, or os.',
      severity: 'error',
      from: { path: '^apps/auth-edge' },
      to: {
        dependencyTypes: ['core'],
        pathNot: ['^node:crypto', '^node:buffer'], // Allow specific safe built-ins if needed
      },
    },

    /* RULE 2: Database Driver Isolation (The "Single Point of Failure" Rule) */
    {
      name: 'db-driver-isolation',
      comment:
        'Only @axiom/database is allowed to import the "postgres" driver or "drizzle-orm" core.',
      severity: 'error',
      from: {
        path: '^packages/',
        pathNot: '^packages/database',
      },
      to: {
        path: ['^postgres$', '^drizzle-orm/postgres-js'],
      },
    },

    /* RULE 3: Strict Layering (The "Gravity" Rule) */
    {
      name: 'no-upstream-imports',
      comment: 'Shared packages cannot import from apps. Logic must flow strictly downwards.',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: '^apps/' },
    },

    /* RULE 4: Utils Purity (The "Atomic" Rule) */
    {
      name: 'utils-purity',
      comment: '@axiom/utils must be a leaf package. It cannot depend on core or database.',
      severity: 'error',
      from: { path: '^packages/utils' },
      to: { path: ['^packages/core', '^packages/database'] },
    },

    /* RULE 5: Domain Logic Isolation */
    {
      name: 'no-db-in-utils',
      comment: 'Utility functions should never have database dependencies.',
      severity: 'error',
      from: { path: '^packages/utils' },
      to: { path: '^packages/database' },
    },

    /* RULE 6: No Circular Dependencies */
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
    /* Enhanced reporting for monorepos */
    reporterOptions: {
      dot: {
        collapsePattern: 'packages/[^/]+',
      },
    },
  },
};
```

---

## File: .prettierignore

```
# Package Manager
pnpm-lock.yaml

# Build Outputs
dist
.next
.turbo

# System/IDE
.env
.env.*
.vscode
.idea
node_modules
```

---

## File: .prettierrc

```
{
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "semi": true,
  "singleQuote": true,
  "quoteProps": "as-needed",
  "jsxSingleQuote": false,
  "trailingComma": "all",
  "bracketSpacing": true,
  "bracketSameLine": false,
  "arrowParens": "always",
  "endOfLine": "lf",
  "proseWrap": "preserve"
}
```

---

## File: biome.json

```json
{
  "$schema": "https://biomejs.dev/schemas/2.4.6/schema.json",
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
    "enabled": false
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true,
      "correctness": {
        "noUnusedImports": "warn",
        "noUnusedVariables": "warn",
        "useExhaustiveDependencies": "warn",
        "noConstAssign": "error",
        "noGlobalObjectCalls": "error",
        "noInvalidConstructorSuper": "error",
        "noUnreachable": "warn",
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
    "parser": {
      "unsafeParameterDecoratorsEnabled": true
    },
    "formatter": {
      "enabled": false
    }
  },
  "json": {
    "parser": {
      "allowComments": true,
      "allowTrailingCommas": true
    },
    "formatter": {
      "enabled": false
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

_Quality is a constraint, not a feature._
```

---

## File: knip.json

```json
{
  "$schema": "https://unpkg.com/knip@5/schema.json",
  "ignore": ["**/*.d.ts", "**/*.snap", ".dependency-cruiser.js", "**/dist/**", "**/drizzle/**"],
  "ignoreDependencies": [
    "pnpm",
    "turbo",
    "@biomejs/biome",
    "knip",
    "dependency-cruiser",
    "typescript",
    "tsx",
    "tsup",
    "wrangler",
    "drizzle-kit",
    "protoc",
    "ts-proto",
    "pino-pretty"
  ],
  "workspaces": {
    ".": {
      "entry": ["vitest.config.ts", "commitlint.config.js"]
    },
    "apps/auth-edge": {
      "entry": "src/index.ts"
    },
    "apps/control-plane": {
      "entry": "src/index.ts"
    },
    "packages/database": {
      "entry": ["src/index.ts", "drizzle.config.ts"]
    },
    "packages/utils": {
      "entry": ["src/index.ts", "src/testing.ts", "src/config/env.ts", "src/config/env-loader.ts"]
    },
    "packages/protos": {
      "entry": ["src/index.ts", "src/generated/*.ts"]
    },
    "packages/*": {
      "entry": "src/index.ts"
    },
    "tests": {
      "entry": ["global-setup.ts", "setup-file.ts"]
    }
  }
}
```

---

## File: lefthook.yml

```yaml
pre-push:
  commands:
    biome-check:
      glob: '*.{js,ts,cjs,mjs,d.cts,d.mts,json,jsonc}'
      run: pnpm biome check .
    prettier-check:
      glob: '*.{js,ts,cjs,mjs,d.cts,d.mts,json,jsonc,md,yml,yaml}'
      run: pnpm prettier --check . --ignore-unknown
    dep-cruise:
      run: pnpm dep:check
    typecheck:
      run: pnpm turbo typecheck --continue --output-logs=new-only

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
    "format": "prettier --write .",
    "format:check": "prettier --check \"**/*.{js,ts,md,json}\" --ignore-unknown",
    "dep:check": "depcruise --config .dependency-cruiser.js apps packages",
    "knip": "knip",
    "test": "vitest run",
    "typecheck": "turbo typecheck --continue",
    "test:watch": "vitest"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "packageManager": "pnpm@10.32.1",
  "dependencies": {
    "@axiom/core": "workspace:*",
    "@axiom/database": "workspace:*",
    "@axiom/utils": "workspace:*"
  },
  "devDependencies": {
    "@biomejs/biome": "^2.4.6",
    "@commitlint/cli": "^20.4.4",
    "@commitlint/config-conventional": "^20.4.4",
    "@faker-js/faker": "^10.3.0",
    "@types/node": "^25.5.0",
    "@types/pg": "^8.18.0",
    "dependency-cruiser": "^17.3.9",
    "dotenv": "^17.3.1",
    "ioredis": "^5.10.0",
    "knip": "^5.86.0",
    "lefthook": "^2.1.4",
    "pg": "^8.20.0",
    "pino-pretty": "^13.1.3",
    "prettier": "^3.8.1",
    "turbo": "^2.8.16",
    "typescript": "^5.9.3",
    "vite-tsconfig-paths": "^6.1.1",
    "vitest": "^4.1.0"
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
  - cpu-features
  - esbuild
  - lefthook
  - protobufjs
  - sharp
  - ssh2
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
      "@axiom/utils/testing": ["./packages/utils/src/testing.ts"],
      "@axiom/utils/env": ["./packages/utils/src/config/env.ts"],
      "@axiom/utils/env-loader": ["./packages/utils/src/config/env-loader.ts"],
      "@axiom/utils": ["./packages/utils/src/index.ts"],
      "@axiom/types": ["./packages/types/src/index.ts"],
      "@axiom/config": ["./packages/config/src/index.ts"],
      "@axiom/database": ["./packages/database/src/index.ts"],
      "@axiom/protos": ["./packages/protos/src/index.ts"],
      "@axiom/email-templates": ["./packages/email-templates/src/index.ts"],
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
    fileParallelism: true,
    globalSetup: './tests/global-setup.ts',
    setupFiles: ['./tests/setup-file.ts'],
    include: [
      'apps/**/*.{test,spec}.{ts,tsx}',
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
      '@axiom/utils/testing': resolve(__dirname, './packages/utils/src/testing.ts'),
      '@axiom/utils/env': resolve(__dirname, './packages/utils/src/config/env.ts'),
      '@axiom/utils/env-factory': resolve(__dirname, './packages/utils/src/config/env-factory.ts'),
      '@axiom/utils/env-loader': resolve(__dirname, './packages/utils/src/config/env-loader.ts'),
      '@axiom/utils': resolve(__dirname, './packages/utils/src/index.ts'),
      '@axiom/types': resolve(__dirname, './packages/types/src/index.ts'),
      '@axiom/config': resolve(__dirname, './packages/config/src/index.ts'),
      '@axiom/database': resolve(__dirname, './packages/database/src/index.ts'),
      '@axiom/protos': resolve(__dirname, './packages/protos/src/index.ts'),
    },
  },
});
```

---

## File: apps\audit-worker\package.json

```json
{
  "name": "@axiom/audit-worker",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsup src/index.ts --format esm",
    "start": "node dist/index.js",
    "typecheck": "tsc --noEmit",
    "db:migrate": "tsx src/infrastructure/clickhouse/migrator.ts"
  },
  "dependencies": {
    "@axiom/config": "workspace:*",
    "@axiom/core": "workspace:*",
    "@axiom/utils": "workspace:*",
    "@clickhouse/client": "^1.18.2",
    "reflect-metadata": "^0.2.2",
    "tsyringe": "^4.10.0"
  },
  "devDependencies": {
    "tsup": "^8.5.1"
  }
}
```

---

## File: apps\audit-worker\tsconfig.json

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "skipLibCheck": true,
    "baseUrl": ".",
    "paths": {
      "@axiom/utils": ["../../packages/utils/src/index.ts"],
      "@axiom/core": ["../../packages/core/src/index.ts"],
      "@axiom/database": ["../../packages/database/src/index.ts"],
      "@axiom/config": ["../../packages/config/src/index.ts"],
      "@axiom/protos": ["../../packages/protos/src/index.ts"],
      "@/*": ["./src/*"]
    },
    "types": ["node"]
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## File: apps\audit-worker\src\index.ts

```typescript
import 'reflect-metadata';
import { STREAM_CONFIG } from '@axiom/config';
import { IoRedisAdapter, RedisService, StreamConsumer } from '@axiom/core';
import { auditWorkerEnvSchema, logger } from '@axiom/utils';
import { createEnv } from '@axiom/utils/env-factory';
import * as dotenv from 'dotenv';
import Redis from 'ioredis';
import { container } from 'tsyringe';
import { ClickHouseService } from '@/infrastructure/clickhouse/clickhouse.service';
import { AuditStreamHandler } from '@/infrastructure/redis/audit-stream.handler';

dotenv.config();

const bootstrap = async () => {
  logger.info('🏗️ Axiom Audit Worker starting...');

  try {
    const workerEnv = createEnv(auditWorkerEnvSchema);

    const redisClient = new Redis(workerEnv.REDIS_URL);
    const redisAdapter = new IoRedisAdapter(redisClient);

    container.registerInstance(RedisService, new RedisService(redisAdapter));

    const clickhouse = container.resolve(ClickHouseService);
    const handler = container.resolve(AuditStreamHandler);
    const redisService = container.resolve(RedisService);

    const consumer = new StreamConsumer(
      redisService,
      STREAM_CONFIG.AUTH_EVENTS.KEY,
      STREAM_CONFIG.AUTH_EVENTS.GROUPS.AUDIT,
      `worker-${crypto.randomUUID().slice(0, 8)}`,
      handler,
    );

    await clickhouse.ping();
    await consumer.init();

    logger.info('🚀 Audit Worker initialized and listening for events.');

    while (true) {
      try {
        await consumer.process();
      } catch (err) {
        logger.error({ err }, 'Error during stream processing cycle');
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  } catch (error) {
    logger.error({ err: error }, '❌ Failed to start Audit Worker');
    process.exit(1);
  }
};

bootstrap();
```

---

## File: apps\audit-worker\src\infrastructure\clickhouse\batch-processor.test.ts

```typescript
import 'reflect-metadata';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BatchProcessor } from '@/infrastructure/clickhouse/batch-processor';
import type {
  AuditLogEntry,
  ClickHouseService,
} from '@/infrastructure/clickhouse/clickhouse.service';

describe('ModuleName', () => {
  let mockClickHouse: ClickHouseService;
  let processor: BatchProcessor;
  let insertMock: ReturnType<typeof vi.fn>;

  const createEntry = (id: string): AuditLogEntry => ({
    id,
    tenantId: '00000000-0000-0000-0000-000000000001',
    actorId: '00000000-0000-0000-0000-000000000002',
    event: 'TEST_EVENT',
    ipAddress: '127.0.0.1',
    metadata: JSON.stringify({ key: 'value' }),
    timestamp: new Date().toISOString(),
  });

  beforeEach(async () => {
    vi.useFakeTimers();

    insertMock = vi.fn().mockResolvedValue(undefined);

    mockClickHouse = {
      insert: insertMock,
      ping: vi.fn().mockResolvedValue(true),
    } as unknown as ClickHouseService;

    processor = new BatchProcessor(mockClickHouse);
  });

  it('should flush immediately when the buffer reaches MAX_BATCH_SIZE (1000)', async () => {
    const entries = Array.from({ length: 1000 }, (_, i) => createEntry(`id-${i}`));

    for (let i = 0; i < 999; i++) {
      processor.push(entries[i]);
    }
    expect(insertMock).not.toHaveBeenCalled();

    processor.push(entries[999]);

    expect(insertMock).toHaveBeenCalledTimes(1);

    const firstCall = insertMock.mock.calls[0];
    if (!firstCall) throw new Error('Insert was not called');

    expect(firstCall[0]).toHaveLength(1000);
    expect(firstCall[0][0].id).toBe('id-0');
  });

  it('should flush after the time interval (5s) even if the buffer is not full', async () => {
    const entry = createEntry('time-trigger-entry');
    processor.push(entry);

    expect(insertMock).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(5001);

    expect(insertMock).toHaveBeenCalledTimes(1);

    const firstCall = insertMock.mock.calls[0];
    if (!firstCall) throw new Error('Insert was not called');

    expect(firstCall[0]).toHaveLength(1);
    expect(firstCall[0][0].id).toBe('time-trigger-entry');
  });

  it('should handle retries by moving failed batches to the retry buffer', async () => {
    const entry = createEntry('fail-entry');

    insertMock.mockRejectedValueOnce(new Error('ClickHouse Down'));

    processor.push(entry);

    await vi.advanceTimersByTimeAsync(5001);

    expect(insertMock).toHaveBeenCalledTimes(1);

    insertMock.mockResolvedValueOnce(undefined);

    await vi.advanceTimersByTimeAsync(5001);

    expect(insertMock).toHaveBeenCalledTimes(2);

    const secondCall = insertMock.mock.calls[1];
    expect(secondCall[0]).toHaveLength(1);
    expect(secondCall[0][0].id).toBe('fail-entry');
  });

  it('should prevent concurrent flushes using the isFlushing lock', async () => {
    const entries = Array.from({ length: 1000 }, (_, i) => createEntry(`id-${i}`));

    let resolveInsert: (val: unknown) => void;
    const slowInsert = new Promise((resolve) => {
      resolveInsert = resolve;
    });
    insertMock.mockReturnValue(slowInsert as Promise<void>);

    for (const entry of entries) {
      processor.push(entry);
    }

    expect(insertMock).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(5001);

    expect(insertMock).toHaveBeenCalledTimes(1);

    resolveInsert!(undefined);
  });
});
```

---

## File: apps\audit-worker\src\infrastructure\clickhouse\batch-processor.ts

```typescript
import { AUDIT_CONFIG } from '@axiom/config';
import { logger } from '@axiom/utils';
import { inject, singleton } from 'tsyringe';
import {
  type AuditLogEntry,
  ClickHouseService,
} from '@/infrastructure/clickhouse/clickhouse.service';

const { MAX_SIZE, FLUSH_INTERVAL_MS, MAX_RETRY_BUFFER_SIZE } = AUDIT_CONFIG.BATCH;

@singleton()
export class BatchProcessor {
  private buffer: AuditLogEntry[] = [];
  private retryBuffer: AuditLogEntry[] = [];
  private isFlushing = false;

  constructor(@inject(ClickHouseService) private readonly clickhouse: ClickHouseService) {
    setInterval(() => {
      this.flush();
    }, FLUSH_INTERVAL_MS);
  }

  public push(entry: AuditLogEntry): void {
    this.buffer.push(entry);

    if (this.buffer.length >= MAX_SIZE && !this.isFlushing) {
      this.flush();
    }
  }

  private async flush(): Promise<void> {
    if (this.isFlushing || (this.buffer.length === 0 && this.retryBuffer.length === 0)) {
      return;
    }

    this.isFlushing = true;

    const currentBatch = this.buffer.splice(0);
    const toWrite = [...this.retryBuffer.splice(0), ...currentBatch];

    try {
      await this.clickhouse.insert(toWrite);
    } catch (error) {
      logger.error(
        { err: error, batchSize: toWrite.length },
        'Failed to flush audit logs to ClickHouse. Moving to retry buffer.',
      );

      this.retryBuffer.push(...toWrite);

      if (this.retryBuffer.length > MAX_RETRY_BUFFER_SIZE) {
        const overflow = this.retryBuffer.length - MAX_RETRY_BUFFER_SIZE;
        this.retryBuffer.splice(0, overflow);
        logger.warn({ dropped: overflow }, 'Retry buffer overflow. Dropping oldest audit logs.');
      }
    } finally {
      this.isFlushing = false;
    }
  }
}
```

---

## File: apps\audit-worker\src\infrastructure\clickhouse\clickhouse.service.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: pkg req */
import { auditWorkerEnvSchema, logger } from '@axiom/utils';
import { createEnv } from '@axiom/utils/env-factory';
import { type ClickHouseClient, createClient } from '@clickhouse/client';
import { singleton } from 'tsyringe';

export interface AuditLogEntry {
  id: string;
  tenantId: string;
  actorId: string;
  event: string;
  ipAddress: string;
  metadata: string;
  timestamp: string | Date;
}

@singleton()
export class ClickHouseService {
  private readonly client: ClickHouseClient;
  private readonly database: string;
  constructor() {
    const workerEnv = createEnv(auditWorkerEnvSchema);
    this.database = workerEnv.CLICKHOUSE_DATABASE;
    this.client = createClient({
      url: workerEnv.CLICKHOUSE_HOST,
      username: workerEnv.CLICKHOUSE_USER,
      password: workerEnv.CLICKHOUSE_PASSWORD,
      database: this.database,
      clickhouse_settings: {
        wait_for_async_insert: 1,
        async_insert: 1,
      },
    });
  }

  async insert(values: AuditLogEntry[]): Promise<void> {
    if (values.length === 0) return;

    try {
      await this.client.insert({
        table: 'audit_logs',
        values,
        format: 'JSONEachRow',
      });
    } catch (err) {
      logger.error({ err, batchSize: values.length }, '❌ ClickHouse Batch Insert Failed');
      throw err;
    }
  }

  async ping(): Promise<boolean> {
    try {
      const result = await this.client.ping();
      return result.success;
    } catch (err) {
      logger.error({ err }, '❌ ClickHouse Ping Failed');
      return false;
    }
  }

  async shutdown(): Promise<void> {
    await this.client.close();
    logger.info('🛑 ClickHouse connection closed.');
  }
}
```

---

## File: apps\audit-worker\src\infrastructure\clickhouse\migrator.ts

```typescript
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditWorkerEnvSchema, logger } from '@axiom/utils';
import { createEnv } from '@axiom/utils/env-factory';
import { createClient } from '@clickhouse/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function migrate() {
  const env = createEnv(auditWorkerEnvSchema);

  const client = createClient({
    url: env.CLICKHOUSE_HOST,
    username: env.CLICKHOUSE_USER,
    password: env.CLICKHOUSE_PASSWORD,
    database: env.CLICKHOUSE_DATABASE,
  });

  try {
    logger.info(`🚀 Starting ClickHouse migration for: ${env.CLICKHOUSE_DATABASE}`);

    await client.command({
      query: `CREATE DATABASE IF NOT EXISTS ${env.CLICKHOUSE_DATABASE}`,
    });

    const schemaPath = path.resolve(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    await client.command({
      query: schemaSql,
      // biome-ignore lint/style/useNamingConvention: Lib Req
      clickhouse_settings: { database: env.CLICKHOUSE_DATABASE },
    });

    logger.info('✅ ClickHouse migration completed successfully.');
  } catch (error) {
    logger.error({ err: error }, '❌ ClickHouse migration failed');
    process.exit(1);
  } finally {
    await client.close();
  }
}

migrate();
```

---

## File: apps\audit-worker\src\infrastructure\clickhouse\schema.sql

```sql
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID,
    tenantId UUID,
    actorId UUID,
    event String,
    ipAddress String,
    metadata String,
    timestamp DateTime64(3, 'UTC')
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenantId, timestamp, event);
```

---

## File: apps\audit-worker\src\infrastructure\redis\audit-stream.handler.ts

```typescript
import type { StreamHandler } from '@axiom/core';
import { logger } from '@axiom/utils';
import { singleton } from 'tsyringe';
import type { BatchProcessor } from '@/infrastructure/clickhouse/batch-processor';
import type { AuditLogEntry } from '@/infrastructure/clickhouse/clickhouse.service';

@singleton()
export class AuditStreamHandler implements StreamHandler {
  constructor(private readonly batchProcessor: BatchProcessor) {}

  async handle(
    eventName: string,
    payload: Record<string, unknown>,
    messageId: string,
  ): Promise<void> {
    try {
      const entry: AuditLogEntry = {
        id: messageId,
        actorId: String(
          payload.userId || payload.actorId || '00000000-0000-0000-0000-000000000000',
        ),
        tenantId: String(payload.tenantId || '00000000-0000-0000-0000-000000000000'),
        ipAddress: String(payload.ip || payload.ipAddress || '0.0.0.0'),
        event: eventName,
        metadata: JSON.stringify(payload),
        timestamp: new Date().toISOString(),
      };

      this.batchProcessor.push(entry);
    } catch (err) {
      logger.error({ err, messageId }, 'Failed to normalize audit log entry');
    }
  }
}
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
    "@axiom/config": "workspace:*",
    "@axiom/core": "workspace:*",
    "@axiom/database": "workspace:*",
    "@axiom/utils": "workspace:*",
    "@upstash/redis": "^1.37.0",
    "hono": "^4.12.7",
    "valibot": "^1.2.0"
  },
  "devDependencies": {
    "@cloudflare/workers-types": "^4.20260313.1",
    "otpauth": "^9.5.0"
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
    },
    "jsx": "react-jsx",
    "jsxImportSource": "hono/jsx",
    "moduleResolution": "bundler"
  },
  "include": [
    "src",
    "src/routes/.well-known/jwks.json.ts",
    "../../packages/utils/src/lib/messages.ts"
  ]
}
```

---

## File: apps\auth-edge\wrangler.toml

```
name = "auth-edge"
main = "src/index.ts"
compatibility_date = "2025-02-24"
compatibility_flags = ["nodejs_compat"]
```

---

## File: apps\auth-edge\src\index.test.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: ENV */

import { createTestRedis, KeyService } from '@axiom/core';
import { drizzle, KeyRepository, postgres } from '@axiom/database';
import { getTestBindings } from '@axiom/utils/testing';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import app from '@/index';
import { clearServicesCache } from '@/lib/services';
import type { AppBindings } from '@/types';

const mockHandler = vi.fn().mockImplementation(() => {
  throw new Error('Boom');
});

describe('edge Redis testing', async () => {
  const prefix = `test-${crypto.randomUUID()}`;
  const testEnv: AppBindings = {
    ...getTestBindings(prefix),
  };

  const clientService = createTestRedis();
  const repo = new KeyRepository(drizzle(postgres(testEnv.DATABASE_URL)));
  const keyService = new KeyService(repo, clientService);

  beforeAll(async () => {
    clearServicesCache();
    app.get('/boom', mockHandler);
  });

  beforeEach(async () => {
    mockHandler.mockClear();
  });

  it('should return valid JWKS', async () => {
    await keyService.generateKey('active');
    const res = await app.request('/.well-known/jwks.json', {}, testEnv);
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.keys.length).toBeGreaterThan(0);
  });

  it('should set strict security headers', async () => {
    const res = await app.request('/v1/health', {}, testEnv);
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
    expect(res.headers.get('Referrer-Policy')).toBe('no-referrer');
    expect(res.headers.get('Content-Security-Policy')).toContain("default-src 'none'");
  });

  it('should handle CORS correctly', async () => {
    const res = await app.request(
      '/v1/health',
      {
        headers: { Origin: 'http://localhost:3000' },
      },
      testEnv,
    );
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:3000');
    expect(res.headers.get('Access-Control-Allow-Credentials')).toBe('true');
  });

  it('should rate limit after 10 requests', async () => {
    const uniqueIp = `172.16.0.${Math.floor(Math.random() * 254)}`;
    const rateLimitEnv = { ...testEnv, APP_ENV: 'production' as const };

    for (let i = 1; i <= 10; i++) {
      const res = await app.request(
        '/v1/health',
        { headers: { 'CF-Connecting-IP': uniqueIp } },
        rateLimitEnv,
      );
      expect(res.status).toBe(200);
    }

    const res = await app.request(
      '/v1/health',
      { headers: { 'CF-Connecting-IP': uniqueIp } },
      rateLimitEnv,
    );
    expect(res.status).toBe(429);
  });

  it('should propagate trace ID', async () => {
    const res = await app.request(
      '/v1/health',
      { headers: { 'X-Request-Id': 'my-custom-trace-id' } },
      testEnv,
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('X-Trace-Id')).toBe('my-custom-trace-id');
  });

  it('Health Check', async () => {
    const res = await app.request('/v1/health', {}, testEnv);
    expect(res.status).toBe(200);
  });

  it('Global Error Handler', async () => {
    const res = await app.request('/boom', {}, testEnv);
    expect(res.status).toBe(500);
    const body = (await res.json()) as any;
    expect(body.error).toBe('Error');
    expect(body.message).toBe('Boom');
  });
});
```

---

## File: apps\auth-edge\src\index.ts

```typescript
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';
import { globalErrorHandler } from '@/middleware/error-handler';
import { initMiddleware } from '@/middleware/init';
import { loggerMiddleware } from '@/middleware/logger';
import { outboxProcessor } from '@/middleware/outbox-processor';
import { rateLimiter } from '@/middleware/rate-limiter';
import jwks from '@/routes/.well-known/jwks.json';
import authRouter from '@/routes/auth';
import docs from '@/routes/docs';
import mfa from '@/routes/mfa';
import orgsRouter from '@/routes/orgs';
import uiRouter from '@/routes/ui';
import stripeWebhook from '@/routes/webhooks/stripe';
import type { HonoContext } from '@/types';

const app = new Hono<HonoContext>();

app.use('*', requestId());
app.use('*', initMiddleware);
app.use('*', outboxProcessor);

app.use(
  '*',
  secureHeaders({
    strictTransportSecurity: 'max-age=63072000; includeSubDomains; preload',
    xFrameOptions: 'DENY',
    xContentTypeOptions: 'nosniff',
    referrerPolicy: 'no-referrer',
    contentSecurityPolicy: {
      defaultSrc: ["'none'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://unpkg.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://unpkg.com'],
      connectSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https://unpkg.com'],
      baseUri: ["'none'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: [],
    },
  }),
);

app.use('*', (c, next) => {
  const corsMiddleware = cors({
    origin: (origin) => {
      const allowed =
        c.env.APP_ENV === 'development' ? origin : c.env.ALLOWED_ORIGINS?.split(',') || [];
      return allowed.includes(origin) ? origin : null;
    },
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    credentials: true,
  });
  return corsMiddleware(c, next);
});

app.route('/v1/webhooks/stripe', stripeWebhook);

app.use('*', loggerMiddleware);
app.use('/v1/*', rateLimiter);

app.onError(globalErrorHandler);

app.route('/v1/docs', docs);
app.route('/.well-known/jwks.json', jwks);
app.route('/v1/auth', authRouter);
app.route('/v1/mfa', mfa);

app.route('/', uiRouter);
app.route('/v1/orgs', orgsRouter);

app.get('/v1/health', (c) => c.json({ status: 'ok', env: c.env.APP_ENV }));

export default app;
```

---

## File: apps\auth-edge\src\types.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: These are okay for Hono and Env */

import type { UserPayload } from '@axiom/core';
import type { logger } from '@axiom/utils';
import type { success } from '@/lib/response';
import type { createServices } from '@/lib/services';
import type { getConnectionsFromEnv } from './lib/infra';

export interface AppBindings {
  DATABASE_URL: string;
  EDGE_REDIS_URL: string;
  EDGE_REDIS_TOKEN: string;
  APP_ENV: 'development' | 'production' | 'test';
  AUTH_PEPPER: string;
  ALLOWED_ORIGINS: string;
  REDIS_PREFIX?: string;
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;
}

export interface AppVariables {
  services: ReturnType<typeof createServices>;
  connections: typeof getConnectionsFromEnv;
  tenantId: string;
  traceId: string;
  logger: typeof logger;
  success: typeof success;
  user: UserPayload;
  theme: {
    primaryColor: string;
    logoUrl: string | null;
    companyName: string;
  };
}

export type HonoContext = {
  Bindings: AppBindings;
  Variables: AppVariables;
};
```

---

## File: apps\auth-edge\src\lib\client.service.ts

```typescript
import type { Context } from 'hono';
import { getConnInfo } from 'hono/cloudflare-workers';

export class ClientService {
  getIpAddress = (c: Context): string => {
    try {
      const connInfo = getConnInfo(c);
      return (
        connInfo?.remote?.address ||
        c.req.header('cf-connecting-ip') ||
        c.req.header('x-real-ip') ||
        c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
        ''
      );
    } catch {
      return (
        c.req.header('cf-connecting-ip') ||
        c.req.header('x-real-ip') ||
        c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
        ''
      );
    }
  };

  getUserAgent = (c: Context): string => {
    return c.req.header('user-agent') ?? '';
  };

  getClientInfo = (c: Context) => {
    return {
      ip: this.getIpAddress(c),
      userAgent: this.getUserAgent(c),
    };
  };
}
```

---

## File: apps\auth-edge\src\lib\cookie.service.ts

```typescript
import { AUTH_CONFIG } from '@axiom/config';
import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';

export class CookieService {
  setSessionCookie(c: Context, token: string, expiresAt: Date) {
    const maxAge = Math.floor((expiresAt.getTime() - Date.now()) / 1000);

    setCookie(c, AUTH_CONFIG.COOKIE_NAME, token, {
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
      path: '/',
      maxAge,
    });
  }

  getSessionCookie(c: Context) {
    return getCookie(c, AUTH_CONFIG.COOKIE_NAME);
  }

  clearSessionCookie(c: Context) {
    deleteCookie(c, AUTH_CONFIG.COOKIE_NAME, {
      path: '/',
      secure: true,
    });
  }

  setOauthStateCookie(c: Context, state: string) {
    setCookie(c, AUTH_CONFIG.OAUTH_STATE_COOKIE, state, {
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
      path: '/',
      maxAge: 600,
    });
  }

  getOauthStateCookie(c: Context) {
    return getCookie(c, AUTH_CONFIG.OAUTH_STATE_COOKIE);
  }

  clearOauthStateCookie(c: Context) {
    deleteCookie(c, AUTH_CONFIG.OAUTH_STATE_COOKIE, {
      path: '/',
      secure: true,
    });
  }
}
```

---

## File: apps\auth-edge\src\lib\infra.ts

```typescript
import { Redis } from '@upstash/redis';
import type { Context } from 'hono';
import type { HonoContext } from '@/types';

export interface Connections {
  redis: Redis;
}

let redisInstance: Redis | null = null;

export const getConnectionsFromEnv = (c: Context<HonoContext>): Connections => {
  const redisUrl = c.env.EDGE_REDIS_URL;
  const redisToken = c.env.EDGE_REDIS_TOKEN;

  if (!redisUrl || !redisToken) {
    throw new Error('Missing required Redis environment variables');
  }

  if (!redisInstance) {
    redisInstance = new Redis({
      url: redisUrl,
      token: redisToken,
      retry: {
        retries: 3,
        backoff: (retryCount) => Math.min(1000 * 2 ** retryCount, 3000),
      },
    });
  }
  return {
    redis: redisInstance,
  };
};
```

---

## File: apps\auth-edge\src\lib\openapi-spec.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: we have to use those. */

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Axiom Auth API',
    version: '1.0.0',
    description:
      'The Edge-native authentication API for Axiom. Handles registration, login, MFA, and token issuance.',
  },
  servers: [
    { url: 'https://auth.axiom.com/v1', description: 'Production Edge' },
    { url: 'http://localhost:8787/v1', description: 'Local Development' },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'PASETO',
      },
      CookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: '__Host-refresh_token',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          tenantId: { type: 'string', format: 'uuid' },
          email: { type: 'string', format: 'email' },
          name: { type: 'string', nullable: true },
          role: { type: 'string', enum: ['admin', 'member', 'moderator'] },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: { type: 'string' },
          message: { type: 'string' },
          code: { type: 'string' },
          traceId: { type: 'string' },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health Check',
        responses: {
          '200': { description: 'OK' },
        },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Register a new user',
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                  name: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'User created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Validation Error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Authenticate a user',
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful or MFA required',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: {
                      type: 'object',
                      properties: {
                        mfaRequired: { type: 'boolean' },
                        user: { $ref: '#/components/schemas/User' },
                        accessToken: { type: 'string' },
                        mfaToken: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Unauthorized',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/auth/mfa/verify': {
      post: {
        summary: 'Verify MFA token and code',
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['mfaToken', 'code'],
                properties: {
                  mfaToken: { type: 'string' },
                  code: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'MFA verification successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: {
                      type: 'object',
                      properties: {
                        user: { $ref: '#/components/schemas/User' },
                        accessToken: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Invalid MFA code or token',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/auth/refresh': {
      post: {
        summary: 'Refresh Access Token',
        security: [{ CookieAuth: [] }],
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: {
          '200': {
            description: 'Token refreshed',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: {
                      type: 'object',
                      properties: {
                        accessToken: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Invalid Session',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/auth/logout': {
      post: {
        summary: 'Logout',
        security: [{ CookieAuth: [] }],
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: {
          '200': {
            description: 'Logged out successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: { type: 'object' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/auth/social/{provider}': {
      get: {
        summary: 'Initiate Social Login',
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
          {
            in: 'path',
            name: 'provider',
            required: true,
            schema: { type: 'string', enum: ['google', 'github'] },
          },
          {
            in: 'query',
            name: 'redirect_to',
            required: false,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '302': {
            description: 'Redirect to OAuth provider',
          },
        },
      },
    },
    '/auth/callback/{provider}': {
      get: {
        summary: 'OAuth Provider Callback',
        parameters: [
          {
            in: 'path',
            name: 'provider',
            required: true,
            schema: { type: 'string', enum: ['google', 'github'] },
          },
          {
            in: 'query',
            name: 'code',
            required: true,
            schema: { type: 'string' },
          },
          {
            in: 'query',
            name: 'state',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '302': {
            description: 'Redirect to application',
          },
        },
      },
    },
    '/mfa/setup': {
      post: {
        summary: 'Initiate MFA Setup',
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: {
          '200': {
            description: 'MFA setup initiated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: {
                      type: 'object',
                      properties: {
                        qrCode: { type: 'string' },
                        secret: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/mfa/activate': {
      post: {
        summary: 'Activate MFA',
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['code'],
                properties: {
                  code: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'MFA activated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: {
                      type: 'object',
                      properties: {
                        backupCodes: {
                          type: 'array',
                          items: { type: 'string' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/login': {
      get: {
        summary: 'Render the Universal Login Page',
        description: 'Returns the server-side rendered HTML login form for the scoped tenant.',
        responses: {
          '200': {
            description: 'The HTML login page',
            content: {
              'text/html': {
                schema: {
                  type: 'string',
                },
              },
            },
          },
        },
      },
    },
    '/register': {
      get: {
        summary: 'Render the Universal Registration Page',
        description:
          'Returns the server-side rendered HTML registration form for the scoped tenant.',
        responses: {
          '200': {
            description: 'The HTML registration page',
            content: {
              'text/html': {
                schema: {
                  type: 'string',
                },
              },
            },
          },
        },
      },
    },
  },
};
```

---

## File: apps\auth-edge\src\lib\response.ts

```typescript
import { ApiError, type ApiResponse, getMessage, type MessageKey } from '@axiom/utils';
import type { Context } from 'hono';
import type { ContentfulStatusCode, StatusCode } from 'hono/utils/http-status';
import type { HonoContext } from '@/types';

export const success = <T, K extends MessageKey>(
  c: Context<HonoContext>,
  data: T,
  res: K,
  meta?: Record<string, unknown>,
) => {
  const message = getMessage(res);
  return c.json(
    {
      success: true,
      data,
      message: message.message,
      code: message.code,
      meta,
    } satisfies ApiResponse<T>,
    message.status as ContentfulStatusCode,
  );
};

export const error = (
  c: Context<HonoContext>,
  err: Error | ApiError | unknown,
  status: StatusCode = 500,
) => {
  const traceId = c.get('traceId') || 'unknown-trace-id';
  const isApiError = err instanceof ApiError;
  const errorName = isApiError ? err.name : err instanceof Error ? err.name : 'InternalServerError';
  const message = err instanceof Error ? err.message : 'An unexpected error occurred';
  const code = isApiError ? err.code : 'AN_UNEXPECTED_ERROR_OCCURRED';

  return c.json(
    {
      success: false,
      error: errorName,
      message,
      traceId,
      code,
    } satisfies ApiResponse,
    status as ContentfulStatusCode,
  );
};
```

---

## File: apps\auth-edge\src\lib\services.ts

```typescript
import {
  AuthService,
  EntitlementService,
  KeyService,
  MfaService,
  OauthStateService,
  PasswordService,
  RedisService,
  SessionService,
  StripeService,
  TokenService,
  UpstashAdapter,
} from '@axiom/core';
import {
  BackupCodeRepository,
  getDb,
  KeyRepository,
  MfaRepository,
  UnitOfWork,
} from '@axiom/database';
import type { Redis } from '@upstash/redis';
import { ClientService } from '@/lib/client.service';
import { CookieService } from '@/lib/cookie.service';
import type { Connections } from './infra';

let redisServiceInstance: RedisService | null = null;
let tokenServiceInstance: TokenService | null = null;
let mfaServiceInstance: MfaService | null = null;
let passwordServiceInstance: PasswordService | null = null;

export const clearServicesCache = () => {
  redisServiceInstance = null;
  tokenServiceInstance = null;
  mfaServiceInstance = null;
  passwordServiceInstance = null;
};

const getRedisService = (redis: Redis, prefix?: string): RedisService => {
  if (!redisServiceInstance) {
    redisServiceInstance = new RedisService(new UpstashAdapter(redis), prefix);
  }
  return redisServiceInstance;
};

const getTokenService = (redisService: RedisService): TokenService => {
  if (!tokenServiceInstance) {
    const keyRepository = new KeyRepository(getDb());
    tokenServiceInstance = new TokenService(new KeyService(keyRepository, redisService));
  }
  return tokenServiceInstance;
};

const getPasswordService = (authPepper: string): PasswordService => {
  if (!passwordServiceInstance) {
    passwordServiceInstance = new PasswordService(authPepper);
  }
  return passwordServiceInstance;
};

const getMfaService = (passwordService: PasswordService): MfaService => {
  if (!mfaServiceInstance) {
    const mfaRepository = new MfaRepository(getDb());
    const backupCodeRepository = new BackupCodeRepository(getDb());
    mfaServiceInstance = new MfaService(mfaRepository, backupCodeRepository, passwordService);
  }
  return mfaServiceInstance;
};

export const createServices = (
  connections: Connections,
  config: { tenantId: string; authPepper: string; redisPrefix?: string },
) => {
  const redisService = getRedisService(connections.redis, config.redisPrefix);
  const tokenService = getTokenService(redisService);
  const passwordService = getPasswordService(config.authPepper);
  const uof = new UnitOfWork(config.tenantId, getDb());
  const sessionService = new SessionService(uof);
  const cookieService = new CookieService();
  const clientService = new ClientService();
  const mfaService = getMfaService(passwordService);
  const oauthStateService = new OauthStateService(config.authPepper);
  const stripeService = new StripeService();
  const entitlementService = new EntitlementService(uof);

  return {
    authService: new AuthService(uof, passwordService, tokenService, sessionService, mfaService),
    redisService,
    tokenService,
    passwordService,
    uof,
    cookieService,
    clientService,
    mfaService,
    oauthStateService,
    stripeService,
    entitlementService,
  };
};
```

---

## File: apps\auth-edge\src\middleware\auth.ts

```typescript
import { ApiError } from '@axiom/utils';
import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

const requireAuth = async (c: Context<HonoContext>, next: Next) => {
  const authHeader = c.req.header('Authorization');

  if (!authHeader) throw new ApiError('AUTH.AUTH_HEADER_MISSING');

  const [scheme, token] = authHeader.split(' ');

  if (scheme.toLowerCase() !== 'bearer' || !token) {
    throw new ApiError('AUTH.AUTH_HEADER_MISSING');
  }

  try {
    const payload = await c.get('services').tokenService.verifyToken(token);
    c.set('user', payload);
    await next();
  } catch (error) {
    throw new ApiError('AUTH.INVALID_SESSION', error);
  }
};

export default requireAuth;
```

---

## File: apps\auth-edge\src\middleware\error-handler.ts

```typescript
import { ApiError } from '@axiom/utils';
import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { error } from '@/lib/response';
import type { HonoContext } from '@/types';

export const globalErrorHandler = async (err: unknown, c: Context<HonoContext>) => {
  const logger = c.get('logger');
  const traceId = c.get('traceId');

  c.header('X-Trace-Id', traceId);

  const statusCode = err instanceof ApiError ? err.statusCode : 500;

  if (statusCode >= 500) {
    logger.error(
      {
        err:
          err instanceof Error ? { message: err.message, stack: err.stack, name: err.name } : err,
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

  return error(c, err, statusCode as ContentfulStatusCode);
};
```

---

## File: apps\auth-edge\src\middleware\init.ts

```typescript
import { connect } from '@axiom/database';
import { logger as baseLogger } from '@axiom/utils';
import type { Context, Next } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import { success } from '@/lib/response';
import type { HonoContext } from '@/types';

export const initMiddleware = async (c: Context<HonoContext>, next: Next) => {
  const traceId = c.get('requestId') || crypto.randomUUID();
  const log = baseLogger?.child ? baseLogger.child({ traceId }) : baseLogger;

  c.set('success', success);
  connect(c.env.DATABASE_URL);
  c.set('connections', getConnectionsFromEnv);
  c.set('traceId', traceId);
  c.set('logger', log);

  try {
    c.header('X-Trace-Id', traceId);
  } catch (e) {
    const _ignore = e;
  }

  return await next();
};
```

---

## File: apps\auth-edge\src\middleware\logger.ts

```typescript
import { logger as baseLogger } from '@axiom/utils';
import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

export const loggerMiddleware = async (c: Context<HonoContext>, next: Next) => {
  const start = Date.now();

  await next();

  const log = c.get('logger') || baseLogger;
  const traceId = c.get('traceId') || 'no-trace-id';

  if (log?.info) {
    log.info({
      message: 'Request Completed',
      traceId,
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      latencyMs: Date.now() - start,
      ip: c.req.header('CF-Connecting-IP') ?? '127.0.0.1',
    });
  }
};
```

---

## File: apps\auth-edge\src\middleware\outbox-processor.ts

```typescript
import { redisConstants, StreamProducer } from '@axiom/core';
import { getDb, OutboxRepository } from '@axiom/database';
import { logger } from '@axiom/utils';
import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

export const outboxProcessor = async (c: Context<HonoContext>, next: Next) => {
  const response = await next();

  const processEvents = async (tenantId: string) => {
    const services = c.get('services');
    if (!services?.redisService) return;

    const db = getDb();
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
```

---

## File: apps\auth-edge\src\middleware\outbox.test.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: ENV */

import { OutboxStatus } from '@axiom/config';
import { RedisService, UpstashAdapter } from '@axiom/core';
import { and, drizzle, eq, postgres, schema } from '@axiom/database';
import { env } from '@axiom/utils/env';
import { Redis } from '@upstash/redis';
import type { Context } from 'hono';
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
      .insert(schema.outbox)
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
      .from(schema.outbox)
      .where(and(eq(schema.outbox.id, event.id), eq(schema.outbox.status, OutboxStatus.PROCESSED)))
      .limit(1);

    expect(processedEvent.length).toBe(1);
    expect(processedEvent[0].processedAt).not.toBeNull();
  });
});
```

---

## File: apps\auth-edge\src\middleware\rate-limiter.ts

```typescript
import { RATE_LIMIT_CONFIG } from '@axiom/config';
import { CacheKeys, RateLimitService, RedisService, UpstashAdapter } from '@axiom/core';
import { ApiError } from '@axiom/utils';
import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

export const rateLimiter = async (c: Context<HonoContext>, next: Next) => {
  if (c.env.APP_ENV === 'test') {
    return await next();
  }

  const ip = c.req.header('CF-Connecting-IP') || c.req.header('x-forwarded-for') || '127.0.0.1';
  const connection = c.get('connections')(c);
  const redisService = new RedisService(new UpstashAdapter(connection.redis));
  const rateLimitService = new RateLimitService(redisService);
  const key = CacheKeys.rateLimit.ip(ip);
  const limit = RATE_LIMIT_CONFIG.DEFAULT.POINTS;
  const windowMs = RATE_LIMIT_CONFIG.DEFAULT.DURATION_SECONDS * 1000;
  const allowed = await rateLimitService.checkLimit(key, limit, windowMs);

  if (!allowed) {
    c.header('Retry-After', RATE_LIMIT_CONFIG.DEFAULT.DURATION_SECONDS.toString());
    throw new ApiError('SYSTEM.RATE_LIMIT_EXCEEDED');
  }

  return await next();
};
```

---

## File: apps\auth-edge\src\middleware\rbac.ts

```typescript
import type { Permission } from '@axiom/config';
import { ApiError } from '@axiom/utils';
import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

export const requirePermission = (permission: Permission) => {
  return async (c: Context<HonoContext>, next: Next) => {
    const user = c.get('user');

    if (!user) {
      throw new ApiError('AUTH.INVALID_SESSION', 'User context not found.');
    }

    if (!user.orgId || !user.orgPermissions) {
      throw new ApiError(
        'AUTH.SESSION_HIJACKED',
        'Active organization context required. Please select an organization.',
      );
    }

    const hasPermission = user.orgPermissions.includes(permission);

    if (!hasPermission) {
      const logger = c.get('logger');
      logger.warn({
        message: 'Unauthorized permission attempt',
        userId: user.sub,
        orgId: user.orgId,
        requiredPermission: permission,
        traceId: c.get('traceId'),
      });

      throw new ApiError(
        'AUTH.SESSION_HIJACKED',
        `Access denied. Missing required permission: ${permission}`,
      );
    }

    await next();
  };
};
```

---

## File: apps\auth-edge\src\middleware\services.ts

```typescript
import type { Context, Next } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import { createServices } from '@/lib/services';
import type { AuthHeadersType } from '@/schemas/auth';
import type { HonoContext } from '@/types';
import { getValidHeaders } from './validation';

export const servicesMiddleware = async (c: Context<HonoContext>, next: Next) => {
  const headers = getValidHeaders<AuthHeadersType>(c);
  const tenantId = headers['x-tenant-id'];
  const connections = getConnectionsFromEnv(c);
  const services = createServices(connections, {
    authPepper: c.env.AUTH_PEPPER,
    tenantId,
    redisPrefix: c.env.REDIS_PREFIX,
  });
  c.set('services', services);
  return await next();
};
```

---

## File: apps\auth-edge\src\middleware\theme.ts

```typescript
import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

export const loadTenantTheme = async (c: Context<HonoContext>, next: Next) => {
  const services = c.get('services');
  const tenantId = c.get('tenantId');

  if (!services || !tenantId) {
    return await next();
  }

  const tenant = await services.uof.execute(async (scope) => {
    const tenantRecord = await scope.tenants.getBranding(tenantId);

    if (!tenantRecord) {
      return null;
    }

    if (!tenantRecord.theme) {
      return await scope.tenants.updateBranding(tenantId, {
        primaryColor: '#000000',
        logoUrl: null,
        companyName: 'Axiom',
      });
    }

    return tenantRecord;
  });

  const theme = tenant?.theme ?? {
    primaryColor: '#000000',
    logoUrl: null,
    companyName: 'Axiom',
  };

  c.set('theme', theme);

  return await next();
};
```

---

## File: apps\auth-edge\src\middleware\validation.test.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: ENV */

import { assertApiResponse, getTestBindings } from '@axiom/utils/testing';
import { Hono } from 'hono';
import { requestId } from 'hono/request-id';
import * as v from 'valibot';
import { beforeAll, describe, it } from 'vitest';
import { clearServicesCache } from '@/lib/services';
import { globalErrorHandler } from '@/middleware/error-handler';
import { initMiddleware } from '@/middleware/init';
import { validate } from '@/middleware/validation';
import type { AppBindings, HonoContext } from '@/types';

describe('Validation Middleware', () => {
  const testApp = new Hono<HonoContext>();

  const testEnv: AppBindings = {
    ...getTestBindings(`test-${crypto.randomUUID()}`),
  };

  beforeAll(() => {
    clearServicesCache();
  });

  testApp.use('*', requestId());
  testApp.use('*', initMiddleware);
  testApp.onError(globalErrorHandler);

  testApp.post('/test', validate({ bodySchema: v.object({ username: v.string() }) }), (c) =>
    c.json({ ok: true }),
  );

  it('should return standardized 400 error when validation fails', async () => {
    const res = await testApp.request(
      '/test',
      {
        method: 'POST',
        body: JSON.stringify({ wrongField: 'oops' }),
        headers: { 'Content-Type': 'application/json' },
      },
      testEnv,
    );

    await assertApiResponse(res, 'SYSTEM.INVALID_REQUEST_BODY');
  });
});
```

---

## File: apps\auth-edge\src\middleware\validation.ts

```typescript
import { ApiError } from '@axiom/utils';
import type { Context, Next } from 'hono';
import { type BaseIssue, type BaseSchema, safeParse } from 'valibot';

type ValidatorOptions = {
  bodySchema?: BaseSchema<unknown, unknown, BaseIssue<unknown>>;
  headerSchema?: BaseSchema<unknown, unknown, BaseIssue<unknown>>;
};

export const validate = ({ bodySchema, headerSchema }: ValidatorOptions) => {
  return async (c: Context, next: Next) => {
    if (headerSchema) {
      const headerResult = safeParse(headerSchema, Object.fromEntries(c.req.raw.headers));
      if (!headerResult.success) {
        throw new ApiError('SYSTEM.INVALID_REQUEST_HEADERS', headerResult.issues[0]?.message);
      }
      c.set('validHeaders', headerResult.output);
    }

    if (bodySchema) {
      const body = await c.req.json();
      const bodyResult = safeParse(bodySchema, body);

      if (!bodyResult.success) {
        throw new ApiError('SYSTEM.INVALID_REQUEST_BODY', bodyResult.issues[0]?.message);
      }

      c.set('validData', bodyResult.output);
    }
    await next();
  };
};

export const getValidData = <T>(c: Context): T => {
  return c.get('validData') as T;
};

export const getValidHeaders = <T>(c: Context): T => {
  return c.get('validHeaders') as T;
};
```

---

## File: apps\auth-edge\src\routes\docs.ts

```typescript
import { Hono } from 'hono';
import { html } from 'hono/html';
import { openApiSpec } from '@/lib/openapi-spec';

const docs = new Hono();

docs.get('/openapi.json', (c) => {
  return c.json(openApiSpec);
});

docs.get('/doc', (c) => {
  return c.html(html`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Axiom Auth API Documentation</title>
        <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css" />
        <style>
          body {
            margin: 0;
            padding: 0;
          }
        </style>
      </head>
      <body>
        <div id="swagger-ui"></div>
        <script
          src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js"
          crossorigin
        ></script>
        <script>
          window.onload = () => {
            window.ui = SwaggerUIBundle({
              url: '/v1/docs/openapi.json',
              dom_id: '#swagger-ui',
              presets: [SwaggerUIBundle.presets.apis, SwaggerUIBundle.SwaggerUIStandalonePreset],
              layout: 'BaseLayout',
            });
          };
        </script>
      </body>
    </html>
  `);
});

export default docs;
```

---

## File: apps\auth-edge\src\routes\orgs.ts

```typescript
import { Permission } from '@axiom/config';
import { Hono } from 'hono';
import requireAuth from '@/middleware/auth';
import { requirePermission } from '@/middleware/rbac';
import type { HonoContext } from '@/types';

const orgsRouter = new Hono<HonoContext>();

orgsRouter.use('*', requireAuth);

orgsRouter.get('/:id/members', requirePermission(Permission.MEMBER_READ), async (c) => {
  return c.json({ members: [] });
});

orgsRouter.post('/:id/invites', requirePermission(Permission.MEMBER_INVITE), async (c) => {
  return c.json({ success: true });
});

orgsRouter.delete('/:id', requirePermission(Permission.ORG_DELETE), async (c) => {
  return c.json({ success: true });
});

export default orgsRouter;
```

---

## File: apps\auth-edge\src\routes\ui.ts

```typescript
import type { Context } from 'hono';
import { Hono } from 'hono';
import { secureHeaders } from 'hono/secure-headers';
import { servicesMiddleware } from '@/middleware/services';
import { loadTenantTheme } from '@/middleware/theme';
import { validate } from '@/middleware/validation';
import { AuthHeadersSchema } from '@/schemas/auth';
import type { HonoContext } from '@/types';
import LoginPage from '@/ui/pages/LoginPage';
import RegisterPage from '@/ui/pages/RegisterPage';

const uiRouter = new Hono<HonoContext>();

uiRouter.use(
  '*',
  secureHeaders({
    contentSecurityPolicy: {
      defaultSrc: ["'none'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      fontSrc: ["'self'"],
      connectSrc: ["'self'"],
      frameAncestors: ["'none'"],
      formAction: ["'self'"],
    },
  }),
);

uiRouter.get(
  '/login',
  validate({ headerSchema: AuthHeadersSchema }),
  servicesMiddleware,
  loadTenantTheme,
  async (c: Context<HonoContext>) => {
    const theme = c.get('theme');
    return c.html(LoginPage(theme));
  },
);

uiRouter.get(
  '/register',
  validate({ headerSchema: AuthHeadersSchema }),
  servicesMiddleware,
  loadTenantTheme,
  async (c: Context<HonoContext>) => {
    const theme = c.get('theme');
    return c.html(RegisterPage(theme));
  },
);

export default uiRouter;
```

---

## File: apps\auth-edge\src\routes\.well-known\jwks.json.ts

```typescript
import { KeyService, RedisService, UpstashAdapter } from '@axiom/core';
import { getDb, KeyRepository } from '@axiom/database';
import { Redis } from '@upstash/redis';
import { Hono } from 'hono';
import type { HonoContext } from '@/types';

const jwks = new Hono<HonoContext>();

jwks.get('*', async (c) => {
  const { EDGE_REDIS_URL, EDGE_REDIS_TOKEN } = c.env;

  const redisClient = new Redis({
    url: EDGE_REDIS_URL,
    token: EDGE_REDIS_TOKEN,
  });
  const adapter = new UpstashAdapter(redisClient);
  const redisService = new RedisService(adapter);

  const db = getDb();

  const keyRepo = new KeyRepository(db);
  const keyService = new KeyService(keyRepo, redisService);

  const data = await keyService.getJwks();

  c.header('Cache-Control', 'public, max-age=3600, stale-while-revalidate=600');
  return c.get('success')(c, data, 'JWKS.FETCH_SUCCESS');
});

export default jwks;
```

---

## File: apps\auth-edge\src\routes\auth\billing.ts

```typescript
import { ApiError } from '@axiom/utils';
import { Hono } from 'hono';
import requireAuth from '@/middleware/auth';
import { getValidHeaders } from '@/middleware/validation';
import type { AuthHeadersType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const billingRoute = new Hono<HonoContext>();

billingRoute.post('/portal', requireAuth, async (c) => {
  const services = c.get('services');
  const headers = getValidHeaders<AuthHeadersType>(c);
  const tenantId = headers['x-tenant-id'];

  const tenant = await services.uof.execute(async (scope) => {
    return await scope.db.query.tenants.findFirst({
      where: (tenants, { eq }) => eq(tenants.id, tenantId),
    });
  });

  if (!tenant?.stripeCustomerId) {
    throw new ApiError(
      'SYSTEM.INVALID_REQUEST_BODY',
      'No billing profile found. Please complete a checkout first.',
    );
  }

  const returnUrl = c.req.header('referer') || 'https://console.axiom.com/dashboard';

  try {
    const portalUrl = await services.stripeService.createPortalSession(
      tenant.stripeCustomerId,
      returnUrl,
      c.env.STRIPE_SECRET_KEY,
    );

    return c.get('success')(c, { url: portalUrl }, 'BILLING.PORTAL_SESSION_CREATED');
  } catch (error) {
    c.get('logger').error({ err: error, tenantId }, 'Failed to create Stripe portal session');
    throw new ApiError('SYSTEM.INTERNAL_ERROR', 'Could not initialize billing portal.');
  }
});

export default billingRoute;
```

---

## File: apps\auth-edge\src\routes\auth\index.ts

```typescript
import { Hono } from 'hono';
import { servicesMiddleware } from '@/middleware/services';
import { validate } from '@/middleware/validation';
import billingRoute from '@/routes/auth/billing';
import loginRoute from '@/routes/auth/login';
import logOut from '@/routes/auth/logout';
import mfaVerifyRoute from '@/routes/auth/mfa-verify';
import refreshRoute from '@/routes/auth/refresh';
import registerRoute from '@/routes/auth/register';
import socialCallback from '@/routes/auth/social-callback';
import socialRedirect from '@/routes/auth/social-redirect';
import { AuthHeadersSchema } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const authRouter = new Hono<HonoContext>();

authRouter.use('*', validate({ headerSchema: AuthHeadersSchema }), servicesMiddleware);
authRouter.route('/login', loginRoute);
authRouter.route('/register', registerRoute);
authRouter.route('/refresh', refreshRoute);
authRouter.route('/logout', logOut);
authRouter.route('/mfa/verify', mfaVerifyRoute);
authRouter.route('/social', socialRedirect);
authRouter.route('/callback', socialCallback);
authRouter.route('/billing', billingRoute);

export default authRouter;
```

---

## File: apps\auth-edge\src\routes\auth\login.ts

```typescript
import { type Context, Hono } from 'hono';
import { getValidData, getValidHeaders, validate } from '@/middleware/validation';
import {
  AuthHeadersSchema,
  type AuthHeadersType,
  LoginSchema,
  type LoginType,
} from '@/schemas/auth';
import type { HonoContext } from '@/types';

const loginRoute = new Hono<HonoContext>();

loginRoute.post(
  '/',
  validate({ bodySchema: LoginSchema, headerSchema: AuthHeadersSchema }),
  async (c: Context<HonoContext>) => {
    const body = getValidData<LoginType>(c);
    const headers = getValidHeaders<AuthHeadersType>(c);

    const { ip, userAgent } = c.get('services').clientService.getClientInfo(c);

    const result = await c.get('services').authService.login({
      ...body,
      tenantId: headers['x-tenant-id'],
      ip,
      userAgent,
    });

    if (result.status === 'MFA_REQUIRED') {
      return c.get('success')(
        c,
        {
          mfaRequired: true,
          mfaToken: result.mfaToken,
        },
        'AUTH.MFA_REQUIRED',
      );
    }

    c.get('services').cookieService.setSessionCookie(
      c,
      result.refreshToken,
      result.session.expiresAt,
    );

    return c.get('success')(
      c,
      {
        mfaRequired: false,
        user: result.user,
        accessToken: result.accessToken,
      },
      'AUTH.LOGIN_SUCCESS',
    );
  },
);

export default loginRoute;
```

---

## File: apps\auth-edge\src\routes\auth\logout.ts

```typescript
import { ApiError } from '@axiom/utils';
import { type Context, Hono } from 'hono';

import type { HonoContext } from '@/types';

const logOut = new Hono<HonoContext>();

logOut.post('/', async (c: Context<HonoContext>) => {
  const { cookieService, authService } = c.get('services');
  const cookie = cookieService.getSessionCookie(c);

  if (!cookie) {
    throw new ApiError('AUTH.INVALID_SESSION');
  }

  await authService.logout(cookie);

  cookieService.clearSessionCookie(c);

  return c.get('success')(c, {}, 'AUTH.LOGOUT_SUCCESS');
});

export default logOut;
```

---

## File: apps\auth-edge\src\routes\auth\mfa-verify.ts

```typescript
import { type Context, Hono } from 'hono';
import { getValidData, validate } from '@/middleware/validation';
import { MfaVerifySchema, type MfaVerifyType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const mfaVerifyRoute = new Hono<HonoContext>();

mfaVerifyRoute.post(
  '/',
  validate({ bodySchema: MfaVerifySchema }),
  async (c: Context<HonoContext>) => {
    const body = getValidData<MfaVerifyType>(c);
    const { authService, cookieService, clientService } = c.get('services');

    const { ip, userAgent } = clientService.getClientInfo(c);

    const result = await authService.verifyMfaLogin(body.mfaToken, body.code, ip, userAgent);

    cookieService.setSessionCookie(c, result.refreshToken, result.session.expiresAt);

    return c.get('success')(
      c,
      {
        user: result.user,
        accessToken: result.accessToken,
      },
      'AUTH.LOGIN_SUCCESS',
    );
  },
);

export default mfaVerifyRoute;
```

---

## File: apps\auth-edge\src\routes\auth\refresh.ts

```typescript
import { ApiError } from '@axiom/utils';
import { type Context, Hono } from 'hono';

import type { HonoContext } from '@/types';

const refreshRoute = new Hono<HonoContext>();

refreshRoute.post('/', async (c: Context<HonoContext>) => {
  const cookieService = c.get('services').cookieService;
  const cookie = cookieService.getSessionCookie(c);

  if (!cookie) {
    throw new ApiError('AUTH.INVALID_SESSION');
  }

  const { ip, userAgent } = c.get('services').clientService.getClientInfo(c);

  const session = await c.get('services').authService.refreshSession(cookie, ip, userAgent);

  cookieService.setSessionCookie(c, session.refreshToken, session.session.expiresAt);

  return c.get('success')(c, { accessToken: session.accessToken }, 'AUTH.REFRESH_SUCCESS');
});

export default refreshRoute;
```

---

## File: apps\auth-edge\src\routes\auth\register.ts

```typescript
import { type Context, Hono } from 'hono';
import { getValidData, getValidHeaders, validate } from '@/middleware/validation';
import {
  AuthHeadersSchema,
  type AuthHeadersType,
  RegisterSchema,
  type RegisterType,
} from '@/schemas/auth';
import type { HonoContext } from '@/types';

const registerRoute = new Hono<HonoContext>();

registerRoute.post(
  '/',
  validate({ bodySchema: RegisterSchema, headerSchema: AuthHeadersSchema }),
  async (c: Context<HonoContext>) => {
    const body = getValidData<RegisterType>(c);
    const headers = getValidHeaders<AuthHeadersType>(c);
    const user = await c
      .get('services')
      .authService.register({ ...body, tenantId: headers['x-tenant-id'] });
    return c.get('success')(c, user, 'AUTH.REGISTER_SUCCESS');
  },
);

export default registerRoute;
```

---

## File: apps\auth-edge\src\routes\auth\social-callback.ts

```typescript
import { getOauthProvider } from '@axiom/core';
import { ApiError } from '@axiom/utils';
import type { Context } from 'hono';
import { Hono } from 'hono';
import type { HonoContext } from '@/types';

const socialCallback = new Hono<HonoContext>();

socialCallback.get('/:provider', async (c: Context<HonoContext>) => {
  const provider = c.req.param('provider');
  const { code, state } = c.req.query();
  const services = c.get('services');

  if (!provider || !code || !state) {
    throw new ApiError('SYSTEM.INVALID_REQUEST_BODY', 'Missing required OAuth parameters.');
  }

  const cookieState = services.cookieService.getOauthStateCookie(c);
  if (!cookieState) {
    throw new ApiError('AUTH.INVALID_SESSION');
  }

  const validated = services.oauthStateService.validateState(state, cookieState);

  const config = await services.uof.execute(async (scope) => {
    return scope.tenants.getOauthConfig(validated.tid, provider);
  });

  if (!config || !config.isEnabled) {
    throw new ApiError('AUTH.INVALID_CREDENTIALS');
  }

  const callbackUrl = `${new URL(c.req.url).origin}/v1/auth/callback/${provider}`;
  const strategy = getOauthProvider(provider, {
    clientId: config.clientId,
    clientSecret: config.clientSecret,
    redirectUri: callbackUrl,
  });

  const token = await strategy.exchangeCode(code);
  const oAuthUser = await strategy.getUserProfile(token);

  const clientInfo = services.clientService.getClientInfo(c);
  const result = await services.authService.loginWithSocial(
    validated.tid,
    provider,
    oAuthUser.id,
    oAuthUser.email,
    clientInfo.ip,
    clientInfo.userAgent,
  );

  if (result.status === 'SUCCESS') {
    services.cookieService.setSessionCookie(c, result.refreshToken, result.session.expiresAt);
    services.cookieService.clearOauthStateCookie(c);

    const destination = validated.rd || '/dashboard';
    return c.redirect(destination);
  }

  if (result.status === 'MFA_REQUIRED') {
    return c.redirect(`/auth/mfa?token=${result.mfaToken}`);
  }

  throw new ApiError('SYSTEM.INTERNAL_ERROR');
});

export default socialCallback;
```

---

## File: apps\auth-edge\src\routes\auth\social-redirect.ts

```typescript
import { getOauthProvider } from '@axiom/core';
import { ApiError } from '@axiom/utils';
import type { Context } from 'hono';
import { Hono } from 'hono';
import { getValidHeaders } from '@/middleware/validation';
import type { AuthHeadersType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const socialRedirect = new Hono<HonoContext>();

socialRedirect.get('/:provider', async (c: Context<HonoContext>) => {
  const tenantId = getValidHeaders<AuthHeadersType>(c)['x-tenant-id'];
  const provider = c.req.param('provider');

  const redirectTo = c.req.query('redirect_to');

  const services = c.get('services');

  if (!provider) {
    throw new ApiError('SYSTEM.INVALID_REQUEST_BODY', 'OAuth provider is required.');
  }

  const config = await services.uof.execute(async (scope) => {
    return scope.tenants.getOauthConfig(tenantId, provider);
  });

  if (!config || !config.isEnabled) {
    throw new ApiError('AUTH.INVALID_CREDENTIALS');
  }

  const state = services.oauthStateService.generateState(tenantId, redirectTo);

  services.cookieService.setOauthStateCookie(c, state);

  const callback = `${new URL(c.req.url).origin}/v1/auth/callback/${provider}`;

  const strategy = getOauthProvider(provider, {
    clientId: config.clientId,
    clientSecret: config.clientSecret,
    redirectUri: callback,
  });

  return c.redirect(strategy.getAuthUrl(state));
});

export default socialRedirect;
```

---

## File: apps\auth-edge\src\routes\mfa\index.ts

```typescript
import { type Context, Hono } from 'hono';
import requireAuth from '@/middleware/auth';
import { servicesMiddleware } from '@/middleware/services';
import { getValidData, validate } from '@/middleware/validation';
import { AuthHeadersSchema, MfaSetupSchema, type MfaSetupType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const mfa = new Hono<HonoContext>();

mfa.use('*', validate({ headerSchema: AuthHeadersSchema }), servicesMiddleware, requireAuth);

mfa.post('/setup', async (c: Context<HonoContext>) => {
  const user = c.get('user');

  const { secret, qrCode } = await c
    .get('services')
    .mfaService.generateSecret(user.email, user.sub);

  return c.get('success')(c, { qrCode, secret }, 'MFA.SETUP_SUCCESS');
});

mfa.post('/activate', validate({ bodySchema: MfaSetupSchema }), async (c: Context<HonoContext>) => {
  const user = c.get('user');
  const body = getValidData<MfaSetupType>(c);

  const codes = await c.get('services').mfaService.activate(body.code, user.sub);

  return c.get('success')(c, { backupCodes: codes }, 'MFA.TOTP_ENABLED');
});

export default mfa;
```

---

## File: apps\auth-edge\src\routes\webhooks\stripe.ts

```typescript
import type { SubscriptionStatus } from '@axiom/config';
import { eq, schema } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { Hono } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import { createServices } from '@/lib/services';
import type { HonoContext } from '@/types';

const stripeWebhook = new Hono<HonoContext>();

/**
 * Local middleware for webhooks.
 * Since Stripe doesn't send a Tenant ID header, we initialize services
 * in 'system' mode to allow signature verification.
 */
stripeWebhook.use('*', async (c, next) => {
  const connections = getConnectionsFromEnv(c);
  const services = createServices(connections, {
    authPepper: c.env.AUTH_PEPPER,
    tenantId: 'system', // Default context for system-level events
    redisPrefix: c.env.REDIS_PREFIX,
  });
  c.set('services', services);
  await next();
});

stripeWebhook.post('/', async (c) => {
  const signature = c.req.header('stripe-signature');
  const rawBody = await c.req.text();
  const services = c.get('services');

  if (!signature) {
    throw new ApiError('SYSTEM.STRIPE_INVALID_SIGNATURE');
  }

  try {
    await services.stripeService.verifyWebhookSignature(
      rawBody,
      signature,
      c.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err) {
    c.get('logger').error({ err }, 'Stripe signature verification failed');
    throw new ApiError('SYSTEM.STRIPE_INVALID_SIGNATURE');
  }

  const event = JSON.parse(rawBody);
  const data = event.data.object;

  await services.uof.execute(async (scope) => {
    switch (event.type) {
      case 'checkout.session.completed': {
        const tenantId = data.client_reference_id;
        const stripeCustomerId = data.customer;

        if (tenantId && stripeCustomerId) {
          await scope.db
            .update(schema.tenants)
            .set({ stripeCustomerId })
            .where(eq(schema.tenants.id, tenantId));
        }
        break;
      }

      case 'customer.subscription.updated': {
        const stripeCustomerId = data.customer;
        const status = data.status as SubscriptionStatus;
        const periodEnd = new Date(data.current_period_end * 1000);

        await scope.db
          .update(schema.tenants)
          .set({
            subscriptionStatus: status,
            currentPeriodEnd: periodEnd,
          })
          .where(eq(schema.tenants.stripeCustomerId, stripeCustomerId));
        break;
      }

      case 'customer.subscription.deleted': {
        const stripeCustomerId = data.customer;

        await scope.db
          .update(schema.tenants)
          .set({
            subscriptionStatus: 'canceled' as SubscriptionStatus,
          })
          .where(eq(schema.tenants.stripeCustomerId, stripeCustomerId));
        break;
      }
    }
  });

  return c.get('success')(c, { received: true }, 'BILLING.WEBHOOK_RECEIVED');
});

export default stripeWebhook;
```

---

## File: apps\auth-edge\src\schemas\auth.ts

```typescript
import * as v from 'valibot';

const Email = v.pipe(
  v.string(),
  v.trim(),
  v.toLowerCase(),
  v.nonEmpty('Email is required.'),
  v.email('Please enter a valid email address.'),
  v.maxLength(100, 'Email must be at most 100 characters.'),
);

const Password = v.pipe(
  v.string(),
  v.nonEmpty('Password is required.'),
  v.minLength(8, 'Password must be at least 8 characters.'),
  v.maxLength(1024, 'Password must be at most 1024 characters.'),
);

const Name = v.pipe(v.string(), v.maxLength(100, 'Name must be at most 100 characters.'));

// ------------------------------ Body Schema------------------------------

// Schemas and types for user login requests
export const LoginSchema = v.object({
  email: Email,
  password: Password,
});
export type LoginType = v.InferInput<typeof LoginSchema>;

// Schemas and types for user registration requests
export const RegisterSchema = v.object({
  name: v.optional(Name),
  email: Email,
  password: Password,
});
export type RegisterType = v.InferInput<typeof RegisterSchema>;

// Schemas and types for TOTP (MFA) Code Activation
export const MfaSetupSchema = v.object({
  code: v.pipe(v.string(), v.length(6)),
});
export type MfaSetupType = v.InferInput<typeof MfaSetupSchema>;

// Schemas and types for MFA Verification
export const MfaVerifySchema = v.object({
  mfaToken: v.string('MFA Token is required'),
  code: v.string('Code is required'),
});
export type MfaVerifyType = v.InferInput<typeof MfaVerifySchema>;

// ------------------------ Header schema-------------------------------

// Schemas and types for authenticated requests (requires X-Tenant-Id header)
export const AuthHeadersSchema = v.object({
  'x-tenant-id': v.pipe(v.string(), v.uuid()),
});
export type AuthHeadersType = v.InferInput<typeof AuthHeadersSchema>;
```

---

## File: apps\auth-edge\src\tests\auth-flow.test.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: ENV */
/** biome-ignore-all lint/security/noSecrets: Testing */

import { AUTH_CONFIG } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { insertTenant } from '@axiom/database';
import {
  assertApiResponse,
  extractRefreshCookie,
  getAuthHeaders,
  getTestBindings,
} from '@axiom/utils/testing';
import { describe, expect, it } from 'vitest';
import app from '../index';
import { clearServicesCache } from '../lib/services';

let testEnv = getTestBindings();

const createTestCredentials = () => ({
  email: `bob-${crypto.randomUUID()}@example.com`,
  password: 'Password1234!',
});

const registerUser = async (email: string, password: string, name: string, tenantId: string) => {
  const res = await app.request(
    '/v1/auth/register',
    {
      method: 'POST',
      headers: getAuthHeaders(tenantId),
      body: JSON.stringify({ email, password, name }),
    },
    testEnv,
  );

  return await assertApiResponse(res, 'AUTH.REGISTER_SUCCESS');
};

const loginUser = async (email: string, password: string, tenantId: string) => {
  const res = await app.request(
    '/v1/auth/login',
    {
      method: 'POST',
      headers: getAuthHeaders(tenantId),
      body: JSON.stringify({ email, password }),
    },
    testEnv,
  );

  return await assertApiResponse<{
    user: { email: string; tenantId: string };
    accessToken: string;
  }>(res, 'AUTH.LOGIN_SUCCESS');
};

const validateCookieHeaders = (setCookie?: string | null) => {
  expect(setCookie).toBeTruthy();
  expect(setCookie).toContain(`${AUTH_CONFIG.COOKIE_NAME}=`);
  expect(setCookie).toContain('HttpOnly');
};

const validateUserData = (loginRes: any, email: string, tenantId: string) => {
  expect(loginRes.data.user.tenantId).toBe(tenantId);
  expect(loginRes.data.user.email).toBe(email);
};

const registerAndLogin = async (tenantId: string, name = 'Bob B') => {
  const { email, password } = createTestCredentials();

  await registerUser(email, password, name, tenantId);

  const loginRes = await loginUser(email, password, tenantId);
  const cookiePair = extractRefreshCookie(loginRes.headers);

  validateCookieHeaders(loginRes.headers['set-cookie']);
  validateUserData(loginRes, email, tenantId);

  return {
    email,
    password,
    loginRes,
    cookiePair,
  };
};

const refreshToken = async (cookiePair: string, tenantId: string) => {
  const res = await app.request(
    '/v1/auth/refresh',
    {
      method: 'POST',
      headers: {
        ...getAuthHeaders(tenantId),
        Cookie: cookiePair,
      },
    },
    testEnv,
  );

  return await assertApiResponse<{ accessToken: string }>(res, 'AUTH.REFRESH_SUCCESS');
};

describe('Authentication Flow Integration', () => {
  it('should enforce tenant isolation for same email', async () => {
    const ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);
    testEnv = getTestBindings(ctx.redisPrefix);
    clearServicesCache();

    const tenantA = await insertTenant(ctx.db);
    const tenantB = await insertTenant(ctx.db);

    const email = `bob-${crypto.randomUUID()}@example.com`;
    const password = 'Password123!';

    await registerUser(email, password, 'Bob A', tenantA.id);
    await registerUser(email, password, 'Bob B', tenantB.id);

    await ctx.keyService.generateKey('active');

    const loginRes = await loginUser(email, password, tenantA.id);

    validateUserData(loginRes, email, tenantA.id);

    await ctx.teardown();
  });
});

describe('Session Management & Token Rotation', async () => {
  const ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);
  testEnv = getTestBindings(ctx.redisPrefix);
  clearServicesCache();

  const tenantA = await insertTenant(ctx.db);

  it('should issue a refresh cookie on successful login', async () => {
    await registerAndLogin(tenantA.id);
  });

  it('should rotate tokens on refresh', async () => {
    const { cookiePair } = await registerAndLogin(tenantA.id);
    const res = await refreshToken(cookiePair!, tenantA.id);

    if (res.success) {
      expect(res.data.accessToken).toBeDefined();
    } else {
      throw new Error('Refresh failed');
    }
  });

  it('should prevent replay attacks (Token Rotation check)', async () => {
    const { cookiePair } = await registerAndLogin(tenantA.id);
    await refreshToken(cookiePair!, tenantA.id);

    const resAgain = await app.request(
      '/v1/auth/refresh',
      {
        method: 'POST',
        headers: {
          ...getAuthHeaders(tenantA.id),
          Cookie: cookiePair!,
        },
      },
      testEnv,
    );

    await assertApiResponse(resAgain, 'AUTH.INVALID_SESSION');
  });

  it('should clear cookie and revoke session on logout', async () => {
    await ctx.keyService.generateKey('active');
    const { cookiePair } = await registerAndLogin(tenantA.id);

    const logOutRes = await app.request(
      '/v1/auth/logout',
      {
        method: 'POST',
        headers: {
          ...getAuthHeaders(tenantA.id),
          Cookie: cookiePair!,
        },
      },
      testEnv,
    );

    const setCookieLogout = logOutRes.headers.get('set-cookie');
    expect(setCookieLogout).toBeTruthy();
    expect(setCookieLogout).toContain(`${AUTH_CONFIG.COOKIE_NAME}=`);
    expect(setCookieLogout).toContain('Max-Age=0');
    await assertApiResponse(logOutRes, 'AUTH.LOGOUT_SUCCESS');
  });
});
```

---

## File: apps\auth-edge\src\tests\billing-webhooks.test.ts

```typescript
/** biome-ignore-all lint/security/noSecrets: TESTING: it's not Secret */
/** biome-ignore-all lint/style/useNamingConvention: It's default */

/** biome-ignore-all lint/security/noSecrets: TESTING */
import { StripeService } from '@axiom/core';
import {
  close,
  connect,
  type DatabaseInstance,
  eq,
  getDb,
  insertTenant,
  schema,
} from '@axiom/database';
import { env } from '@axiom/utils/env';
import { assertApiResponse, getTestBindings } from '@axiom/utils/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import app from '../index';

describe('Stripe Webhook Integration', () => {
  const testEnv = getTestBindings();
  let db: DatabaseInstance;

  beforeAll(async () => {
    connect(env.DATABASE_URL);

    db = getDb();
  });

  afterAll(async () => {
    await close();
  });

  beforeEach(() => {
    vi.spyOn(StripeService.prototype, 'verifyWebhookSignature').mockResolvedValue(true);
  });

  it('should link a Stripe Customer ID to a Tenant on checkout completion', async () => {
    const tenant = await insertTenant(db);
    const stripeCustomerId = `cus_test_123`;

    const payload = {
      id: 'evt_test_1',
      type: 'checkout.session.completed',
      data: {
        object: {
          client_reference_id: tenant.id,
          customer: stripeCustomerId,
        },
      },
    };

    const res = await app.request(
      '/v1/webhooks/stripe',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'stripe-signature': 't=123,v1=mock',
        },
        body: JSON.stringify(payload),
      },
      testEnv,
    );

    await assertApiResponse(res, 'BILLING.WEBHOOK_RECEIVED');

    const updatedTenant = await db.query.tenants.findFirst({
      where: eq(schema.tenants.id, tenant.id),
    });

    expect(updatedTenant?.stripeCustomerId).toBe(stripeCustomerId);
  });

  it('should be idempotent when receiving the same checkout event twice', async () => {
    const tenant = await insertTenant(db);
    const stripeCustomerId = `cus_idemp_123`;

    const payload = {
      id: 'evt_idemp_1',
      type: 'checkout.session.completed',
      data: {
        object: {
          client_reference_id: tenant.id,
          customer: stripeCustomerId,
        },
      },
    };

    const res1 = await app.request(
      '/v1/webhooks/stripe',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'stripe-signature': 'mock' },
        body: JSON.stringify(payload),
      },
      testEnv,
    );
    expect(res1.status).toBe(200);

    const res2 = await app.request(
      '/v1/webhooks/stripe',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'stripe-signature': 'mock' },
        body: JSON.stringify(payload),
      },
      testEnv,
    );

    expect(res2.status).toBe(200);

    const finalTenant = await db.query.tenants.findFirst({
      where: eq(schema.tenants.id, tenant.id),
    });
    expect(finalTenant?.stripeCustomerId).toBe(stripeCustomerId);
  });

  it('should update subscription status and period end date', async () => {
    const stripeCustomerId = `cus_sub_123`;
    const tenant = await insertTenant(db, { stripeCustomerId });

    const stripeTimestamp = Math.floor(Date.now() / 1000) + 3600;
    const expectedDate = new Date(stripeTimestamp * 1000);

    const payload = {
      id: 'evt_sub_updated',
      type: 'customer.subscription.updated',
      data: {
        object: {
          customer: stripeCustomerId,
          status: 'active',
          current_period_end: stripeTimestamp,
        },
      },
    };

    const res = await app.request(
      '/v1/webhooks/stripe',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'stripe-signature': 'mock',
        },
        body: JSON.stringify(payload),
      },
      testEnv,
    );

    await assertApiResponse(res, 'BILLING.WEBHOOK_RECEIVED');

    const updatedTenant = await db.query.tenants.findFirst({
      where: eq(schema.tenants.id, tenant.id),
    });

    expect(updatedTenant?.subscriptionStatus).toBe('active');
    expect(Math.floor(updatedTenant!.currentPeriodEnd!.getTime() / 1000)).toBe(
      Math.floor(expectedDate.getTime() / 1000),
    );
  });
});
```

---

## File: apps\auth-edge\src\tests\mfa-enforcement.test.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: ENV */
/** biome-ignore-all lint/security/noSecrets: Testing */

import { AUTH_CONFIG, UserRole } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { insertTenant, insertUser, schema } from '@axiom/database';
import { assertApiResponse, getAuthHeaders, getTestBindings } from '@axiom/utils/testing';
import { Secret, TOTP } from 'otpauth';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import app from '../index';
import { clearServicesCache } from '../lib/services';

let testEnv = getTestBindings();

describe('MFA Lifecycle Integration', () => {
  let ctx: TestContext;
  let tenantId: string;
  let user: schema.User;

  beforeEach(async () => {
    ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);
    testEnv = getTestBindings(ctx.redisPrefix);
    clearServicesCache();

    await ctx.keyService.generateKey('active');

    const tenant = await insertTenant(ctx.db);
    tenantId = tenant.id;

    user = await insertUser(ctx.db, tenantId);

    const passwordHash = await ctx.passwordService.hash('Password123!');
    await ctx.db.insert(schema.identities).values({
      userId: user.id,
      provider: 'email',
      providerId: user.email,
      passwordHash,
    });
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  const getAuthToken = async () => {
    return await ctx.tokenService.signAccessToken({
      sub: user.id,
      email: user.email,
      role: UserRole.MEMBER,
      tid: tenantId,
    });
  };

  it('should allow a logged-in user to initiate MFA setup', async () => {
    const token = await getAuthToken();

    const res = await app.request(
      '/v1/mfa/setup',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantId, token),
      },
      testEnv,
    );

    const body = await assertApiResponse<{ qrCode: string; secret: string }>(
      res,
      'MFA.SETUP_SUCCESS',
    );
    if (body.success) {
      expect(body.data.qrCode).toBeDefined();
      expect(body.data.secret).toBeDefined();
    } else {
      throw new Error('MFA setup failed');
    }
  });

  it('should allow a user to activate MFA with a valid code', async () => {
    const token = await getAuthToken();

    const { secret } = await ctx.mfaService.generateSecret(user.email, user.id);
    const totp = new TOTP({
      secret: Secret.fromBase32(secret),
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
    });
    const currentToken = totp.generate();

    const res = await app.request(
      '/v1/mfa/activate',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantId, token),
        body: JSON.stringify({ code: currentToken }),
      },
      testEnv,
    );

    await assertApiResponse(res, 'MFA.TOTP_ENABLED');
  });

  it('should interrupt login and require MFA if factor is active', async () => {
    const { secret } = await ctx.mfaService.generateSecret(user.email, user.id);
    const totp = new TOTP({
      secret: Secret.fromBase32(secret),
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
    });
    const currentToken = totp.generate();
    await ctx.mfaService.activate(currentToken, user.id);

    const res = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantId),
        body: JSON.stringify({ email: user.email, password: 'Password123!' }),
      },
      testEnv,
    );

    const body = await assertApiResponse<{ mfaRequired: boolean; mfaToken: string }>(
      res,
      'AUTH.MFA_REQUIRED',
    );
    if (body.success) {
      expect(body.data.mfaToken).toBeDefined();
      expect(body.data.mfaRequired).toBe(true);
    } else {
      throw new Error('Login failed');
    }
  });

  it('should complete login after successful MFA verification', async () => {
    const { secret } = await ctx.mfaService.generateSecret(user.email, user.id);
    const totp = new TOTP({
      secret: Secret.fromBase32(secret),
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
    });
    const currentToken = totp.generate();
    await ctx.mfaService.activate(currentToken, user.id);

    const loginRes = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantId),
        body: JSON.stringify({ email: user.email, password: 'Password123!' }),
      },
      testEnv,
    );

    const loginBody = await assertApiResponse<{ mfaToken: string }>(loginRes, 'AUTH.MFA_REQUIRED');

    if (loginBody.success) {
      const resMfa = await app.request(
        '/v1/auth/mfa/verify',
        {
          method: 'POST',
          headers: getAuthHeaders(tenantId),
          body: JSON.stringify({ mfaToken: loginBody.data.mfaToken, code: currentToken }),
        },
        testEnv,
      );

      const bodyMfa = await assertApiResponse(resMfa, 'AUTH.LOGIN_SUCCESS');
      const setCookie = bodyMfa.headers['set-cookie'];
      expect(setCookie).toBeTruthy();
      expect(setCookie).toContain(`${AUTH_CONFIG.COOKIE_NAME}=`);
      expect(setCookie).toContain('HttpOnly');
    } else {
      throw new Error('MFA challenge failed');
    }
  });
});
```

---

## File: apps\auth-edge\src\tests\org-isolation.test.ts

```typescript
import { TestContext } from '@axiom/core';
import { schema } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('Hierarchical Organization Isolation', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await TestContext.create();
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should prevent a user from switching to an organization they do not belong to', async () => {
    let userId: string;
    let orgBlueId: string;
    let orgRedId: string;

    await ctx.uow.execute(async (scope) => {
      const [tenant] = await scope.db
        .insert(schema.tenants)
        .values({ id: ctx.tenantId, name: 'Acme Corp', slug: `acme-${crypto.randomUUID()}` })
        .returning();

      const orgBlue = await scope.organizations.create('Blue Team', 'blue');
      const orgRed = await scope.organizations.create('Red Team', 'red');

      const user = await scope.users.create({ email: 'alice@acme.com', name: 'Alice' });
      const [role] = await scope.db
        .insert(schema.roles)
        .values({ tenantId: tenant.id, name: 'Member' })
        .returning();

      await scope.organizations.addMember(orgBlue.id, user.id, role.id);

      userId = user.id;
      orgBlueId = orgBlue.id;
      orgRedId = orgRed.id;
    });

    await ctx.keyService.generateKey('active');

    const token = await ctx.authService.switchOrganization(userId!, orgBlueId!);
    expect(token).toBeDefined();

    const illegalSwitch = ctx.authService.switchOrganization(userId!, orgRedId!);
    await expect(illegalSwitch).rejects.toThrow(ApiError);
    await expect(illegalSwitch).rejects.toMatchObject({ code: 'INVALID_SESSION' });
  });

  it('should return empty permissions for organizations without membership', async () => {
    await ctx.uow.execute(async (scope) => {
      await scope.db.insert(schema.tenants).values({
        id: ctx.tenantId,
        name: 'Test Tenant',
        slug: `test-${crypto.randomUUID()}`,
      });

      const user = await scope.users.create({ email: 'bob@acme.com' });
      const randomOrgId = crypto.randomUUID();

      const permissions = await scope.organizations.getMemberPermissions(randomOrgId, user.id);

      expect(permissions).toBeInstanceOf(Array);
      expect(permissions.length).toBe(0);
    });
  });
});
```

---

## File: apps\auth-edge\src\tests\rbac-middleware.test.ts

```typescript
import { Permission } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { assertApiResponse, getAuthHeaders, getTestBindings } from '@axiom/utils/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import app from '../index';
import { clearServicesCache } from '../lib/services';
import requireAuth from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { servicesMiddleware } from '../middleware/services';
import { validate } from '../middleware/validation';
import { AuthHeadersSchema } from '../schemas/auth';

describe('RBAC Middleware Integration', () => {
  let ctx: TestContext;
  const testEnv = getTestBindings();

  beforeAll(async () => {
    ctx = await TestContext.create();
    clearServicesCache();

    await ctx.keyService.generateKey('active');

    app.get(
      '/v1/test/admin-only',
      validate({ headerSchema: AuthHeadersSchema }),
      servicesMiddleware,
      requireAuth,
      requirePermission(Permission.ORG_DELETE),
      (c) => c.json({ allowed: true }),
    );
  });

  const getScopedToken = async (permissions: Permission[] | undefined, orgId?: string) => {
    return await ctx.tokenService.signAccessToken({
      sub: crypto.randomUUID(),
      email: 'test@axiom.com',
      role: 'member' as any,
      tid: ctx.tenantId,
      orgId: orgId,
      orgPermissions: permissions,
    });
  };

  it('should allow access (200 OK) when the token contains the required permission', async () => {
    const token = await getScopedToken([Permission.ORG_DELETE], 'org_123');

    const res = await app.request(
      '/v1/test/admin-only',
      {
        method: 'GET',
        headers: getAuthHeaders(ctx.tenantId, token),
      },
      testEnv,
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as { allowed: boolean };
    expect(body.allowed).toBe(true);
  });

  it('should block access (403 Forbidden) when the token lacks the required permission', async () => {
    const token = await getScopedToken([Permission.MEMBER_READ], 'org_123');

    const res = await app.request(
      '/v1/test/admin-only',
      {
        method: 'GET',
        headers: getAuthHeaders(ctx.tenantId, token),
      },
      testEnv,
    );

    await assertApiResponse(res, 'AUTH.SESSION_HIJACKED');
    expect(res.status).toBe(403);
  });

  it('should block access (403 Forbidden) when the token has no organization context', async () => {
    const token = await getScopedToken(undefined, undefined);

    const res = await app.request(
      '/v1/test/admin-only',
      {
        method: 'GET',
        headers: getAuthHeaders(ctx.tenantId, token),
      },
      testEnv,
    );

    await assertApiResponse(res, 'AUTH.SESSION_HIJACKED');
    expect(res.status).toBe(403);
  });
});
```

---

## File: apps\auth-edge\src\tests\social-linking.test.ts

```typescript
import { TestContext } from '@axiom/core';
import { eq, schema } from '@axiom/database';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('Social Identity Linking Integration', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await TestContext.create();
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should link a new social identity to an existing email-based user', async () => {
    await ctx.uow.execute(async (scope) => {
      await scope.db
        .insert(schema.tenants)
        .values({ id: ctx.tenantId, name: 'Test', slug: 'test' });
    });

    const user = await ctx.uow.execute(async (scope) => {
      return await scope.users.create({
        email: 'sarah@example.com',
      });
    });

    await ctx.uow.execute(async (scope) => {
      await scope.users.createIdentity(user.id, 'email', 'sarah@example.com', {
        passwordHash: 'hash',
      });
    });

    await ctx.keyService.generateKey('active');

    await ctx.authService.loginWithSocial(
      ctx.tenantId,
      'google',
      'google-12345',
      'sarah@example.com',
      '127.0.0.1',
      'agent',
    );

    const usersInDb = await ctx.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'sarah@example.com'));

    expect(usersInDb.length).toBe(1);

    const identities = await ctx.db
      .select()
      .from(schema.identities)
      .where(eq(schema.identities.userId, user.id));

    expect(identities.length).toBe(2);
  });
});
```

---

## File: apps\auth-edge\src\tests\token-reminting.test.ts

```typescript
import { Permission } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { schema } from '@axiom/database';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('Token Re-minting & Claims Integrity', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await TestContext.create();
    await ctx.keyService.generateKey('active');
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should include organization context and flattened permissions in the PASETO claims', async () => {
    let userId: string;
    let orgId: string;

    await ctx.uow.execute(async (scope) => {
      await scope.db
        .insert(schema.tenants)
        .values({ id: ctx.tenantId, name: 'Acme Corp', slug: `acme-${crypto.randomUUID()}` });

      const org = await scope.organizations.create('Engineering', 'eng');
      orgId = org.id;

      const user = await scope.users.create({ email: 'lead@acme.com', name: 'Alice' });
      userId = user.id;

      const [p1] = await scope.db
        .insert(schema.permissions)
        .values({ key: Permission.ORG_DELETE, description: 'Can delete the org' })
        .returning();

      const [p2] = await scope.db
        .insert(schema.permissions)
        .values({ key: Permission.MEMBER_INVITE, description: 'Can invite members' })
        .returning();

      const [role] = await scope.db
        .insert(schema.roles)
        .values({ tenantId: ctx.tenantId, name: 'Admin' })
        .returning();

      await scope.db.insert(schema.rolePermissions).values([
        { roleId: role.id, permissionId: p1.id },
        { roleId: role.id, permissionId: p2.id },
      ]);

      await scope.organizations.addMember(org.id, user.id, role.id);
    });

    const token = await ctx.authService.switchOrganization(userId!, orgId!);

    const claims = await ctx.tokenService.verifyToken(token);

    expect(claims.sub).toBe(userId!);
    expect(claims.tid).toBe(ctx.tenantId);

    expect(claims.orgId).toBe(orgId!);
    expect(claims.orgRole).toBe('Admin');

    expect(claims.orgPermissions).toBeDefined();
    expect(claims.orgPermissions).toContain(Permission.ORG_DELETE);
    expect(claims.orgPermissions).toContain(Permission.MEMBER_INVITE);
    expect(claims.orgPermissions).toHaveLength(2);

    expect(claims.scope).toBe('access');
  });
});
```

---

## File: apps\auth-edge\src\ui\layouts\BaseLayout.tsx

```tsx
import type { HtmlEscapedString } from 'hono/utils/html';

const BaseLayout = (
  title: string,
  children: HtmlEscapedString | Promise<HtmlEscapedString>,
  theme: {
    primaryColor: string;
    logoUrl: string | null;
    companyName: string;
  },
) => {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title} | Axiom Auth</title>
    <style>
      :root {
        --primary-color: ${theme.primaryColor};
      }
    </style>
    <link rel="stylesheet" href="/public/css/main.css" />
  </head>
  <body>
    <main id="axiom-container">
      ${theme.logoUrl ? `<img src="${theme.logoUrl}" alt="${theme.companyName}" />` : ''}
      ${children}
    </main>
  </body>
</html>`;
};

export default BaseLayout;
```

---

## File: apps\auth-edge\src\ui\pages\LoginPage.tsx

```tsx
import { html } from 'hono/html';
import BaseLayout from '@/ui/layouts/BaseLayout';

const LoginPage = (theme: {
  primaryColor: string;
  logoUrl: string | null;
  companyName: string;
}) => {
  const content = html`
    <div class="login-container">
      <h1>Sign In to Your Account</h1>
      <form method="POST" action="/v1/auth/login">
        <div class="form-field">
          <label for="email">Email Address</label>
          <input type="email" name="email" id="email" required />
        </div>
        <div class="form-field">
          <label for="password">Password</label>
          <input type="password" name="password" id="password" required />
        </div>
        <button type="submit">Sign In</button>
      </form>
      <p>
        <a href="/v1/auth/register">Don't have an account? Register here.</a>
      </p>
    </div>
  `;

  return BaseLayout('Sign In', content, theme);
};

export default LoginPage;
```

---

## File: apps\auth-edge\src\ui\pages\pages.test.tsx

```tsx
import { html } from 'hono/html';
import { describe, expect, it } from 'vitest';
import LoginPage from '@/ui/pages/LoginPage';
import RegisterPage from '@/ui/pages/RegisterPage';

const mockTheme = {
  primaryColor: '#ff0000',
  logoUrl: null,
  companyName: 'Test Corp',
};

describe('UI Page Rendering', () => {
  it('should render the Login Page correctly', async () => {
    const login = LoginPage(mockTheme);
    expect(login.toString()).toMatchSnapshot();
    expect(login.toString()).toContain('--primary-color: #ff0000');
    expect(login.toString()).toContain(html`<h1>Sign In to Your Account</h1>`.toString());
    expect(login.toString()).toContain('action="/v1/auth/login"');
  });

  it('should render the Register Page correctly', async () => {
    const register = RegisterPage(mockTheme);
    expect(register.toString()).toMatchSnapshot();
    expect(register.toString()).toContain('--primary-color: #ff0000');
    expect(register.toString()).toContain(html`<h1>Create Your Account</h1>`.toString());
    expect(register.toString()).toContain('action="/v1/auth/register"');
  });
});
```

---

## File: apps\auth-edge\src\ui\pages\RegisterPage.tsx

```tsx
import { html } from 'hono/html';
import BaseLayout from '@/ui/layouts/BaseLayout';

const RegisterPage = (theme: {
  primaryColor: string;
  logoUrl: string | null;
  companyName: string;
}) => {
  const content = html`
    <div class="register-container">
      <h1>Create Your Account</h1>
      <form method="POST" action="/v1/auth/register">
        <div class="form-field">
          <label for="name">Full Name</label>
          <input type="text" name="name" id="name" />
        </div>
        <div class="form-field">
          <label for="email">Email Address</label>
          <input type="email" name="email" id="email" required />
        </div>
        <div class="form-field">
          <label for="password">Password</label>
          <input type="password" name="password" id="password" required />
        </div>
        <button type="submit">Create Account</button>
      </form>
      <p>
        <a href="/v1/auth/login">Already have an account? Sign in.</a>
      </p>
    </div>
  `;

  return BaseLayout('Create Account', content, theme);
};

export default RegisterPage;
```

---

## File: apps\auth-edge\src\ui\pages\__snapshots__\pages.test.tsx.snap

```
// Vitest Snapshot v1, https://vitest.dev/guide/snapshot.html

exports[`UI Page Rendering > should render the Login Page correctly 1`] = `
"<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sign In | Axiom Auth</title>
    <style>
      :root {
        --primary-color: #ff0000;
      }
    </style>
    <link rel="stylesheet" href="/public/css/main.css" />
  </head>
  <body>
    <main id="axiom-container">
      
      
    <div class="login-container">
      <h1>Sign In to Your Account</h1>
      <form method="POST" action="/v1/auth/login">
        <div class="form-field">
          <label for="email">Email Address</label>
          <input type="email" name="email" id="email" required />
        </div>
        <div class="form-field">
          <label for="password">Password</label>
          <input type="password" name="password" id="password" required />
        </div>
        <button type="submit">Sign In</button>
      </form>
      <p>
        <a href="/v1/auth/register">Don't have an account? Register here.</a>
      </p>
    </div>
  
    </main>
  </body>
</html>"
`;

exports[`UI Page Rendering > should render the Register Page correctly 1`] = `
"<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Create Account | Axiom Auth</title>
    <style>
      :root {
        --primary-color: #ff0000;
      }
    </style>
    <link rel="stylesheet" href="/public/css/main.css" />
  </head>
  <body>
    <main id="axiom-container">
      
      
    <div class="register-container">
      <h1>Create Your Account</h1>
      <form method="POST" action="/v1/auth/register">
        <div class="form-field">
          <label for="name">Full Name</label>
          <input type="text" name="name" id="name" />
        </div>
        <div class="form-field">
          <label for="email">Email Address</label>
          <input type="email" name="email" id="email" required />
        </div>
        <div class="form-field">
          <label for="password">Password</label>
          <input type="password" name="password" id="password" required />
        </div>
        <button type="submit">Create Account</button>
      </form>
      <p>
        <a href="/v1/auth/login">Already have an account? Sign in.</a>
      </p>
    </div>
  
    </main>
  </body>
</html>"
`;
```

---

## File: apps\control-plane\package.json

```json
{
  "name": "@axiom/control-plane",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsup src/index.ts --format esm",
    "start": "node dist/index.js",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@axiom/core": "workspace:*",
    "@axiom/database": "workspace:*",
    "@axiom/protos": "workspace:*",
    "@axiom/utils": "workspace:*",
    "@grpc/grpc-js": "^1.14.3",
    "fastify": "^5.8.2",
    "reflect-metadata": "^0.2.2",
    "tsyringe": "^4.10.0"
  }
}
```

---

## File: apps\control-plane\tsconfig.json

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "skipLibCheck": true,
    "baseUrl": ".",
    "paths": {
      "@axiom/utils": ["../../packages/utils/src/index.ts"],
      "@axiom/core": ["../../packages/core/src/index.ts"],
      "@axiom/database": ["../../packages/database/src/index.ts"],
      "@axiom/config": ["../../packages/config/src/index.ts"],
      "@axiom/protos": ["../../packages/protos/src/index.ts"],
      "@/*": ["./src/*"]
    },
    "types": ["node"]
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## File: apps\control-plane\src\index.ts

```typescript
import 'reflect-metadata';
import { connect, UnitOfWork } from '@axiom/database';
import { logger } from '@axiom/utils';
import fastify, { type FastifyInstance } from 'fastify';
import { container } from 'tsyringe';
import { CreateOrganizationCommand } from '@/application/commands/create-organization.command';
import { CreateOrganizationHandler } from '@/application/commands/create-organization.handler';
import { CreateTenantCommand } from '@/application/commands/create-tenant.command';
import { CreateTenantHandler } from '@/application/commands/create-tenant.handler';
import { InviteUserCommand } from '@/application/commands/invite-user.command';
import { InviteUserHandler } from '@/application/commands/invite-user.handler';
import { GetUserHandler } from '@/application/queries/get-user.handler';
import { GetUserQuery } from '@/application/queries/get-user.query';
import { CommandBus } from '@/infrastructure/bus/command-bus';
import { QueryBus } from '@/infrastructure/bus/query-bus';
import { GrpcServer } from '@/infrastructure/grpc/grpc-server';

class HttpServer {
  constructor(private app: FastifyInstance = fastify()) {}

  async start(port = 8000) {
    return new Promise<void>((resolve, reject) => {
      this.app.listen({ port, host: '0.0.0.0' }, (err, address) => {
        if (err) {
          logger.error(err);
          return reject(err);
        }
        logger.info(`Control Plane Server listening at ${address}`);
        resolve();
      });
    });
  }
}

const bootstrap = async () => {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    throw new Error('DATABASE_URL environment variable is required');
  }
  const db = connect(dbUrl);

  container.registerInstance('database', db);
  container.registerInstance('UnitOfWork', new UnitOfWork('system', db));
  container.resolve(CommandBus).register(CreateTenantCommand, CreateTenantHandler);
  container.resolve(CommandBus).register(CreateOrganizationCommand, CreateOrganizationHandler);
  container.resolve(CommandBus).register(InviteUserCommand, InviteUserHandler);
  container.resolve(QueryBus).register(GetUserQuery, GetUserHandler);
  container.resolve(GrpcServer).start(50051);

  const httpServer = new HttpServer();
  await httpServer.start(8000);
};

await bootstrap().catch((err) => {
  logger.error(err);
  process.exit(1);
});
```

---

## File: apps\control-plane\src\application\commands\create-organization.command.ts

```typescript
import type { Command } from '@/application/core/command';

export class CreateOrganizationCommand implements Command {
  constructor(
    public readonly name: string,
    public readonly slug: string,
    public readonly creatorId: string,
  ) {}
}
```

---

## File: apps\control-plane\src\application\commands\create-organization.handler.ts

```typescript
import { AxiomEvent, UserRole } from '@axiom/config';
import type { schema, TenantScope } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { singleton } from 'tsyringe';
import type { CreateOrganizationCommand } from '@/application/commands/create-organization.command';
import type { CommandHandler } from '@/application/core/command-handler';

@singleton()
export class CreateOrganizationHandler implements CommandHandler<
  CreateOrganizationCommand,
  schema.Organization
> {
  async handle(
    command: CreateOrganizationCommand,
    scope: TenantScope,
  ): Promise<schema.Organization> {
    const org = await scope.organizations.create(command.name, command.slug);

    const adminRole = await scope.db.query.roles.findFirst({
      where: (roles, { eq, and }) =>
        and(eq(roles.tenantId, scope.tenantId), eq(roles.role, UserRole.ADMIN)),
    });

    if (!adminRole) {
      throw new ApiError('ORG.ROLE_NOT_FOUND');
    }

    await scope.organizations.addMember(org.id, command.creatorId, adminRole.id);

    scope.queueEvent(AxiomEvent.ORGANIZATION_CREATED, {
      orgId: org.id,
      tenantId: scope.tenantId,
      creatorId: command.creatorId,
    });

    return org;
  }
}
```

---

## File: apps\control-plane\src\application\commands\create-tenant.command.ts

```typescript
import type { Command } from '@/application/core/command';

export class CreateTenantCommand implements Command {
  constructor(
    public readonly name: string,
    public readonly slug: string,
  ) {}
}
```

---

## File: apps\control-plane\src\application\commands\create-tenant.handler.ts

```typescript
import { AxiomEvent } from '@axiom/config';
import { schema, type TenantScope } from '@axiom/database';
import { singleton } from 'tsyringe';
import type { CreateTenantCommand } from '@/application/commands/create-tenant.command';
import type { CommandHandler } from '@/application/core/command-handler';

@singleton()
export class CreateTenantHandler implements CommandHandler<CreateTenantCommand, schema.Tenant> {
  async handle(command: CreateTenantCommand, scope: TenantScope): Promise<schema.Tenant> {
    const [res] = await scope.db
      .insert(schema.tenants)
      .values({
        name: command.name,
        slug: command.slug,
      })
      .returning();

    scope.queueEvent(AxiomEvent.TENANT_CREATED, { tenantId: res.id, slug: res.slug });

    return res;
  }
}
```

---

## File: apps\control-plane\src\application\commands\create-tenant.spec.ts

```typescript
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import 'reflect-metadata';
import { AxiomEvent } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { eq, insertTenant, schema } from '@axiom/database';
import { logger } from '@axiom/utils';
import { container } from 'tsyringe';
import { CreateTenantCommand } from '@/application/commands/create-tenant.command';
import { CreateTenantHandler } from '@/application/commands/create-tenant.handler';
import { CommandBus } from '@/infrastructure/bus/command-bus';

describe('Create Tenant', () => {
  let ctx: TestContext;
  let bus: CommandBus;
  beforeEach(async () => {
    ctx = await TestContext.create();
    await insertTenant(ctx.db, { id: ctx.tenantId });
    container.registerInstance('UnitOfWork', ctx.uow);
    bus = container.resolve(CommandBus);
    bus.register(CreateTenantCommand, CreateTenantHandler);
  });

  afterEach(async () => {
    await ctx.teardown();
    container.clearInstances();
  });

  it('should persist tenant and queue creation event', async () => {
    await bus.execute(new CreateTenantCommand('Acme', '123ABC'));

    const verifyTenant = await ctx.db
      .select()
      .from(schema.tenants)
      .where(eq(schema.tenants.slug, '123ABC'));

    const verifyOutbox = await ctx.db
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.eventName, AxiomEvent.TENANT_CREATED));

    logger.info(verifyTenant);
    logger.info(verifyOutbox);

    expect(verifyTenant.length).toBe(1);
    expect(verifyOutbox[0].eventName).toBe(AxiomEvent.TENANT_CREATED);
  });

  it('should rollback if the slug is a duplicate', async () => {
    await bus.execute(new CreateTenantCommand('Acme', 'duplicate'));

    const secondAttempt = bus.execute(new CreateTenantCommand('Other Corp', 'duplicate'));

    await expect(secondAttempt).rejects.toThrow();

    const checkFail = await ctx.db
      .select()
      .from(schema.tenants)
      .where(eq(schema.tenants.name, 'Other Corp'));

    expect(checkFail.length).toBe(0);
  });
});
```

---

## File: apps\control-plane\src\application\commands\invite-user.command.ts

```typescript
import type { Command } from '@/application/core/command';

export class InviteUserCommand implements Command {
  constructor(
    public readonly email: string,
    public readonly organizationId: string,
    public readonly roleId: string,
    public readonly inviterId: string,
  ) {}
}
```

---

## File: apps\control-plane\src\application\commands\invite-user.handler.ts

```typescript
import { randomBytes } from 'node:crypto';
import { AxiomEvent } from '@axiom/config';
import type { schema, TenantScope } from '@axiom/database';
import { singleton } from 'tsyringe';
import type { InviteUserCommand } from '@/application/commands/invite-user.command';
import type { CommandHandler } from '@/application/core/command-handler';

@singleton()
export class InviteUserHandler implements CommandHandler<
  InviteUserCommand,
  schema.OrganizationInvitation
> {
  async handle(
    command: InviteUserCommand,
    scope: TenantScope,
  ): Promise<schema.OrganizationInvitation> {
    const token = randomBytes(32).toString('hex');
    const expiryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const res = await scope.invitations.create({
      email: command.email,
      invitedBy: command.inviterId,
      roleId: command.roleId,
      organizationId: command.organizationId,
      expiresAt: expiryDate,
      token,
      tenantId: scope.tenantId,
    });

    scope.queueEvent(AxiomEvent.ORG_INVITE_CREATED, { email: res.email, token: res.token });

    return res;
  }
}
```

---

## File: apps\control-plane\src\application\commands\update-tenant-branding.command.ts

```typescript
import type { Command } from '@/application/core/command';

export class UpdateTenantBrandingCommand implements Command {
  constructor(
    readonly tenantId: string,
    readonly branding: {
      primaryColor: string;
      logoUrl: string | null;
      companyName: string;
    },
  ) {}
}
```

---

## File: apps\control-plane\src\application\commands\update-tenant-branding.handler.ts

```typescript
import { AxiomEvent } from '@axiom/config';
import { eq, schema, type TenantScope } from '@axiom/database';
import { singleton } from 'tsyringe';
import type { UpdateTenantBrandingCommand } from '@/application/commands/update-tenant-branding.command';
import type { CommandHandler } from '@/application/core/command-handler';

@singleton()
export class UpdateTenantBrandingHandler implements CommandHandler<
  UpdateTenantBrandingCommand,
  schema.Tenant
> {
  async handle(command: UpdateTenantBrandingCommand, scope: TenantScope): Promise<schema.Tenant> {
    const [res] = await scope.db
      .update(schema.tenants)
      .set({
        theme: command.branding,
      })
      .where(eq(schema.tenants.id, command.tenantId))
      .returning();

    scope.queueEvent(AxiomEvent.TENANT_BRANDING_UPDATED, { tenantId: command.tenantId });

    return res;
  }
}
```

---

## File: apps\control-plane\src\application\core\command-handler.ts

```typescript
/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */

import type { TenantScope } from '@axiom/database';
import type { Command } from '@/application/core/command';

export interface CommandHandler<C extends Command, R = void> {
  handle(command: C, scope: TenantScope): Promise<R>;
}

export type CommandHandlerClass<T extends Command> = new (...args: any[]) => CommandHandler<T, any>;
```

---

## File: apps\control-plane\src\application\core\command.ts

```typescript
/** biome-ignore-all lint/suspicious/noEmptyInterface: No properties required by default */
/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */
export interface Command {}

export type CommandClass<T extends Command> = new (...args: any[]) => T;
```

---

## File: apps\control-plane\src\application\core\query-handler.ts

```typescript
/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */
import type { Query } from '@/application/core/query';

export interface QueryHandler<Q extends Query, R = any> {
  handle(Query: Q): Promise<R>;
}

export type QueryHandlerClass<Q extends Query, R> = new (...args: any[]) => QueryHandler<Q, R>;
```

---

## File: apps\control-plane\src\application\core\query.ts

```typescript
/** biome-ignore-all lint/suspicious/noEmptyInterface: No properties required by default */
/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */
export interface Query {}

export type QueryClass<T extends Query> = new (...args: any[]) => T;
```

---

## File: apps\control-plane\src\application\queries\get-user.handler.ts

```typescript
/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */

import { singleton } from 'tsyringe';
import type { QueryHandler } from '@/application/core/query-handler';
import type { GetUserQuery } from './get-user.query';

@singleton()
export class GetUserHandler implements QueryHandler<GetUserQuery, any> {
  async handle(query: GetUserQuery) {
    return {
      id: query.id,
      email: 'hi@axiom.com',
      name: 'Hi',
      role: 'hi',
      tenantId: 'hi',
    };
  }
}
```

---

## File: apps\control-plane\src\application\queries\get-user.query.ts

```typescript
import type { Query } from '@/application/core/query';

export class GetUserQuery implements Query {
  constructor(public readonly id: string) {}
}
```

---

## File: apps\control-plane\src\application\services\api-key.service.spec.ts

```typescript
import 'reflect-metadata';
import { createHash } from 'node:crypto';
import { TestContext } from '@axiom/core';
import { insertTenant } from '@axiom/database';
import { container } from 'tsyringe';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ApiKeyService } from '@/application/services/api-key.service';

describe('ApiKeyService Security Logic', () => {
  let ctx: TestContext;
  let service: ApiKeyService;

  beforeEach(async () => {
    ctx = await TestContext.create();
    await insertTenant(ctx.db, { id: ctx.tenantId });
    container.registerInstance('database', ctx.db);
    service = container.resolve(ApiKeyService);
  });

  afterEach(async () => {
    await ctx.teardown();
    container.clearInstances();
  });

  it('should generate a cryptographically secure key and store only the hash', async () => {
    const keyName = 'Production Integration';
    const result = await service.generate(ctx.tenantId, keyName);

    expect(result.rawKey.startsWith('ax_live_')).toBe(true);

    expect(result.record.keyPreview).toMatch(/^ax_live_\*{8}[a-f0-9]{4}$/);

    expect(result.rawKey).not.toBe(result.record.keyHash);

    const manualHash = createHash('sha256').update(result.rawKey).digest('hex');
    expect(manualHash).toBe(result.record.keyHash);
  });

  it('should associate the key with the correct tenant', async () => {
    const result = await service.generate(ctx.tenantId, 'Tenant Key');
    expect(result.record.tenantId).toBe(ctx.tenantId);
  });
});
```

---

## File: apps\control-plane\src\application\services\api-key.service.ts

```typescript
import { createHash, randomBytes } from 'node:crypto';
import type { DatabaseInstance } from '@axiom/database';
import { schema } from '@axiom/database';
import { inject, singleton } from 'tsyringe';

type GenerateResult = {
  rawKey: string;
  record: schema.ApiKey;
};

@singleton()
export class ApiKeyService {
  constructor(@inject('database') private readonly db: DatabaseInstance) {}

  private hashKey(data: string) {
    return createHash('sha256').update(data).digest('hex');
  }

  async generate(tenantId: string, name: string): Promise<GenerateResult> {
    const rawKey = `ax_live_${randomBytes(32).toString('hex')}`;
    const preview = `ax_live_********${rawKey.slice(-4)}`;
    const hash = this.hashKey(rawKey);

    const [res] = await this.db
      .insert(schema.apiKeys)
      .values({
        tenantId,
        name,
        keyHash: hash,
        keyPreview: preview,
      })
      .returning();

    return { rawKey, record: res };
  }
}
```

---

## File: apps\control-plane\src\application\services\domain-verification.service.ts

```typescript
import { promises as dns } from 'node:dns';
import { logger } from '@axiom/utils';
import { singleton } from 'tsyringe';

@singleton()
export class DomainVerificationService {
  private static readonly VERIFICATION_PREFIX = 'axiom-verification=';

  public async verify(domain: string, expectedToken: string): Promise<boolean> {
    try {
      const records = await dns.resolveTxt(domain);

      const found = records.some((record) =>
        record.some(
          (str) => str === `${DomainVerificationService.VERIFICATION_PREFIX}${expectedToken}`,
        ),
      );

      if (!found) {
        logger.warn(`Domain ${domain} has TXT records, but none matched the expected token.`);
      }

      return found;
    } catch (err: unknown) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        typeof (err as { code: string }).code === 'string'
      ) {
        const code = (err as { code: string }).code;
        if (code === 'ENOTFOUND') {
          logger.warn(`Domain ${domain} not found (ENOTFOUND).`);
        } else if (code === 'ENODATA') {
          logger.warn(`Domain ${domain} has no TXT records (ENODATA).`);
        } else {
          logger.error(`Error verifying domain ${domain}: ${String(err)}`);
        }
      } else {
        logger.error(`Unexpected error verifying domain ${domain}: ${String(err)}`);
      }

      return false;
    }
  }
}
```

---

## File: apps\control-plane\src\infrastructure\bus\command-bus.spec.ts

```typescript
import 'reflect-metadata';
import { TestContext } from '@axiom/core';
import { eq, schema, type TenantScope } from '@axiom/database';
import { container, injectable } from 'tsyringe';
import { afterEach, describe, expect, it } from 'vitest';
import type { Command } from '@/application/core/command';
import type { CommandHandler } from '@/application/core/command-handler';
import { CommandBus } from '@/infrastructure/bus/command-bus';

class SuccessCommand implements Command {
  constructor(
    public readonly name: string,
    public readonly slug: string,
  ) {}
}

@injectable()
class SuccessHandler implements CommandHandler<SuccessCommand, void> {
  async handle(command: SuccessCommand, scope: TenantScope): Promise<void> {
    await scope.db.insert(schema.tenants).values({
      name: command.name,
      slug: command.slug,
    });
  }
}

@injectable()
class FailHandler implements CommandHandler<SuccessCommand, void> {
  async handle(command: SuccessCommand, scope: TenantScope): Promise<void> {
    await scope.db.insert(schema.tenants).values({
      name: command.name,
      slug: command.slug,
    });

    throw new Error('VOLUNTARY_CRASH');
  }
}

describe('CommandBus Integration', () => {
  afterEach(() => {
    container.clearInstances();
  });

  it('should commit database changes when the handler succeeds', async () => {
    const ctx = await TestContext.create();

    try {
      container.registerInstance('UnitOfWork', ctx.uow);
      const bus = container.resolve(CommandBus);

      bus.register(SuccessCommand, SuccessHandler);

      const testName = 'Success Tenant';
      const testSlug = `success-slug-${crypto.randomUUID()}`;

      await bus.execute(new SuccessCommand(testName, testSlug));

      const result = await ctx.db
        .select()
        .from(schema.tenants)
        .where(eq(schema.tenants.slug, testSlug));

      expect(result.length).toBe(1);
      expect(result[0].name).toBe(testName);
    } finally {
      await ctx.teardown();
    }
  });

  it('should rollback database changes when the handler throws an error', async () => {
    const ctx = await TestContext.create();

    try {
      container.registerInstance('UnitOfWork', ctx.uow);
      const bus = container.resolve(CommandBus);

      bus.register(SuccessCommand, FailHandler);

      const testSlug = 'should-not-exist';

      await expect(bus.execute(new SuccessCommand('Fail Tenant', testSlug))).rejects.toThrow(
        'VOLUNTARY_CRASH',
      );

      const result = await ctx.db
        .select()
        .from(schema.tenants)
        .where(eq(schema.tenants.slug, testSlug));

      expect(result.length).toBe(0);
    } finally {
      await ctx.teardown();
    }
  });
});
```

---

## File: apps\control-plane\src\infrastructure\bus\command-bus.ts

```typescript
/** biome-ignore-all lint/complexity/noStaticOnlyClass: tsyringe DI class */
/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */

import 'reflect-metadata';
import type { UnitOfWork } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { container, inject, singleton } from 'tsyringe';
import type { Command, CommandClass } from '@/application/core/command';
import type { CommandHandlerClass } from '@/application/core/command-handler';

@singleton()
export class CommandBus {
  private readonly registry = new Map<CommandClass<any>, CommandHandlerClass<any>>();
  constructor(@inject('UnitOfWork') private readonly unitOfWork: UnitOfWork) {}

  register<T extends Command>(command: CommandClass<T>, handler: CommandHandlerClass<T>): void {
    this.registry.set(command, handler);
  }

  async execute<T extends Command, R>(command: T): Promise<R> {
    const handlerClass = this.registry.get(command.constructor as CommandClass<T>);

    if (!handlerClass)
      throw new ApiError(
        'SYSTEM.INTERNAL_ERROR',
        `No handler registered for command: ${command.constructor.name}`,
      );

    const handler = container.resolve(handlerClass);

    return await this.unitOfWork.execute(async (scope) => {
      return await handler.handle(command, scope);
    });
  }
}
```

---

## File: apps\control-plane\src\infrastructure\bus\query-bus.ts

```typescript
/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */

import { ApiError } from '@axiom/utils';
import type { Query, QueryClass } from '@/application/core/query';
import type { QueryHandlerClass } from '@/application/core/query-handler';
import 'reflect-metadata';
import { container, singleton } from 'tsyringe';

@singleton()
export class QueryBus {
  private readonly registry = new Map<QueryClass<any>, QueryHandlerClass<any, any>>();

  register<T extends Query, R>(query: QueryClass<T>, queryHandler: QueryHandlerClass<T, R>) {
    this.registry.set(query, queryHandler);
  }

  async execute<Q extends Query, R>(query: Q): Promise<R> {
    const handlerClass = this.registry.get(query.constructor as QueryClass<Q>);

    if (!handlerClass)
      throw new ApiError(
        'SYSTEM.INTERNAL_ERROR',
        `No query handler registered for query: ${query.constructor.name}`,
      );

    const handler = container.resolve(handlerClass);

    return await handler.handle(query);
  }
}
```

---

## File: apps\control-plane\src\infrastructure\grpc\grpc-server.ts

```typescript
/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */

import 'reflect-metadata';
import { UserService } from '@axiom/protos';
import { logger } from '@axiom/utils';
import * as grpc from '@grpc/grpc-js';
import { inject, singleton } from 'tsyringe';
import { UserServiceHandler } from '@/interfaces/grpc/user-service.handler';

@singleton()
export class GrpcServer {
  private readonly server = new grpc.Server();

  constructor(@inject(UserServiceHandler) private readonly userServiceHandler: UserServiceHandler) {
    this.server = new grpc.Server();
  }

  start(port = 50051): void {
    this.server.addService(
      UserService.UserServiceDefinition as any,
      this.userServiceHandler as any,
    );

    this.server.bindAsync(
      `0.0.0.0:${port}`,
      grpc.ServerCredentials.createInsecure(),
      (error, boundPort) => {
        if (error) {
          logger.error({ error }, '❌ Failed to bind gRPC server');
          return;
        }

        this.server.start();
        logger.info(`📞 gRPC Server listening on port ${boundPort}`);
      },
    );
  }

  public async stop(): Promise<void> {
    return new Promise((resolve) => {
      this.server.tryShutdown(() => {
        logger.info('🛑 gRPC Server shut down');
        resolve();
      });
    });
  }
}
```

---

## File: apps\control-plane\src\interfaces\grpc\user-service.handler.ts

```typescript
import 'reflect-metadata';
import type { UserService } from '@axiom/protos';
import { singleton } from 'tsyringe';
import { GetUserQuery } from '@/application/queries/get-user.query';
import type { QueryBus } from '@/infrastructure/bus/query-bus';

@singleton()
export class UserServiceHandler {
  constructor(private readonly queryBus: QueryBus) {}

  async getUser(request: UserService.GetUserRequest) {
    const query = new GetUserQuery(request.id || '');
    return await this.queryBus.execute(query);
  }
}
```

---

## File: apps\email-worker\package.json

```json
{
  "name": "@axiom/email-worker",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsup src/index.ts --format esm",
    "start": "node dist/index.js",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@axiom/config": "workspace:*",
    "@axiom/core": "workspace:*",
    "@axiom/email-templates": "workspace:*",
    "@axiom/utils": "workspace:*",
    "reflect-metadata": "^0.2.2",
    "tsyringe": "^4.10.0"
  }
}
```

---

## File: apps\email-worker\tsconfig.json

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "skipLibCheck": true,
    "baseUrl": ".",
    "paths": {
      "@axiom/utils": ["../../packages/utils/src/index.ts"],
      "@axiom/core": ["../../packages/core/src/index.ts"],
      "@axiom/database": ["../../packages/database/src/index.ts"],
      "@axiom/config": ["../../packages/config/src/index.ts"],
      "@axiom/protos": ["../../packages/protos/src/index.ts"],
      "@axiom/email-templates": ["../../packages/email-templates/src/index.ts"],
      "@/*": ["./src/*"]
    },
    "types": ["node"]
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## File: apps\email-worker\src\handlers\email-stream.handler.ts

```typescript
import { AxiomEvent } from '@axiom/config';
import { IEmailProvider, StreamHandler } from '@axiom/core';
import { render, WelcomeEmail } from '@axiom/email-templates';
import { inject, singleton } from 'tsyringe';
```

---

## File: apps\webhook-worker\package.json

```json
{
  "name": "@axiom/webhook-worker",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsup src/index.ts --format esm",
    "start": "node dist/index.js",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@axiom/config": "workspace:*",
    "@axiom/core": "workspace:*",
    "@axiom/database": "workspace:*",
    "@axiom/utils": "workspace:*",
    "reflect-metadata": "^0.2.2",
    "tsyringe": "^4.10.0"
  },
  "devDependencies": {
    "tsup": "^8.5.1"
  }
}
```

---

## File: apps\webhook-worker\tsconfig.json

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "skipLibCheck": true,
    "baseUrl": ".",
    "paths": {
      "@axiom/utils": ["../../packages/utils/src/index.ts"],
      "@axiom/core": ["../../packages/core/src/index.ts"],
      "@axiom/database": ["../../packages/database/src/index.ts"],
      "@axiom/config": ["../../packages/config/src/index.ts"],
      "@axiom/protos": ["../../packages/protos/src/index.ts"],
      "@/*": ["./src/*"]
    },
    "types": ["node"]
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## File: apps\webhook-worker\src\index.ts

```typescript
import 'reflect-metadata';
import { STREAM_CONFIG } from '@axiom/config';
import { IoRedisAdapter, RedisService, StreamConsumer } from '@axiom/core';
import { connect, UnitOfWork } from '@axiom/database';
import { logger } from '@axiom/utils';
import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { container } from 'tsyringe';
import { WebhookStreamHandler } from '@/infrastructure/redis/webhook-stream.handler';

async function bootstrap() {
  logger.info('🚀 Axiom Webhook Worker starting...');

  try {
    const db = connect(env.DATABASE_URL);

    const redisClient = new Redis(env.REDIS_URL);
    const redisAdapter = new IoRedisAdapter(redisClient);
    const redisService = new RedisService(redisAdapter);

    container.registerInstance('database', db);
    container.registerInstance(RedisService, redisService);

    container.registerInstance('UnitOfWork', new UnitOfWork('system', db));

    const handler = container.resolve(WebhookStreamHandler);

    const consumer = new StreamConsumer(
      redisService,
      STREAM_CONFIG.AUTH_EVENTS.KEY,
      STREAM_CONFIG.AUTH_EVENTS.GROUPS.WEBHOOKS,
      `worker-${crypto.randomUUID().slice(0, 8)}`,
      handler,
    );

    await consumer.init();
    logger.info('✅ Webhook Consumer Group initialized.');

    logger.info('🎧 Listening for internal events...');

    while (true) {
      try {
        await consumer.process();
      } catch (err) {
        logger.error({ err }, 'Error during stream processing cycle');

        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  } catch (error) {
    logger.fatal({ err: error }, '❌ Failed to start Webhook Worker');
    process.exit(1);
  }
}

bootstrap();
```

---

## File: apps\webhook-worker\src\application\services\webhook-dispatcher.service.ts

```typescript
import { WEBHOOK_CONFIG } from '@axiom/config';
import { logger } from '@axiom/utils';
import { inject, singleton } from 'tsyringe';
import { WebhookSignerService } from './webhook-signer.service';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@singleton()
export class WebhookDispatcher {
  constructor(
    @inject(WebhookSignerService) private readonly webhookSignerService: WebhookSignerService,
  ) {}

  async dispatch(url: string, payload: object, secret: string): Promise<void> {
    const { signature, timestamp } = await this.webhookSignerService.sign(payload, secret);
    const body = JSON.stringify(payload);

    for (let i = 0; i < WEBHOOK_CONFIG.MAX_ATTEMPTS; i++) {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Axiom-Signature': `t=${timestamp},v1=${signature}`,
          },
          body,
        });

        if (response.ok) {
          logger.info({ url, attempt: i + 1 }, 'Webhook delivered successfully');
          return;
        }

        logger.warn(
          { url, status: response.status, attempt: i + 1 },
          'Webhook delivery failed with non-2xx status',
        );
      } catch (error) {
        logger.warn(
          {
            url,
            error: error instanceof Error ? error.message : String(error),
            attempt: i + 1,
          },
          'Webhook delivery failed due to network error',
        );
      }

      if (i < WEBHOOK_CONFIG.MAX_ATTEMPTS - 1) {
        const backoff = WEBHOOK_CONFIG.INITIAL_BACKOFF_MS * 2 ** i;
        await sleep(backoff);
      }
    }

    logger.error(
      { url, attempts: WEBHOOK_CONFIG.MAX_ATTEMPTS },
      'Webhook delivery failed after maximum retries',
    );
  }
}
```

---

## File: apps\webhook-worker\src\application\services\webhook-dispatcher.test.ts

```typescript
import 'reflect-metadata';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WebhookDispatcher } from './webhook-dispatcher.service';
import type { WebhookSignerService } from './webhook-signer.service';

describe('WebhookDispatcher', () => {
  let dispatcher: WebhookDispatcher;
  const mockSigner = {
    sign: vi.fn().mockResolvedValue({ signature: 'mock-sig', timestamp: 12345 }),
  } as unknown as WebhookSignerService;

  beforeEach(() => {
    vi.clearAllMocks();
    dispatcher = new WebhookDispatcher(mockSigner);
  });

  it('should terminate the loop on first successful delivery (2xx)', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });

    vi.stubGlobal('fetch', fetchMock);

    await dispatcher.dispatch('https://example.com/hook', { data: 'test' }, 'secret');

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('should retry until success if initial attempts fail', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({ ok: true });

    vi.stubGlobal('fetch', fetchMock);

    await dispatcher.dispatch('https://example.com/hook', { data: 'test' }, 'secret');

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('should respect the maximum attempt limit', async () => {
    vi.useFakeTimers();

    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    vi.stubGlobal('fetch', fetchMock);

    const promise = dispatcher.dispatch('https://example.com/hook', { data: 'test' }, 'secret');

    await vi.runAllTimersAsync();

    await promise;

    expect(fetchMock).toHaveBeenCalledTimes(5);

    vi.useRealTimers();
  });

  it('should handle network exceptions and continue retrying', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('DNS Timeout'))
      .mockResolvedValueOnce({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    await dispatcher.dispatch('https://example.com/hook', { data: 'test' }, 'secret');

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
```

---

## File: apps\webhook-worker\src\application\services\webhook-signer.service.ts

```typescript
import { createHmac } from 'node:crypto';
import { singleton } from 'tsyringe';

@singleton()
export class WebhookSignerService {
  async sign(payload: object, secret: string): Promise<{ signature: string; timestamp: number }> {
    const unixTimestamp: number = Math.floor(Date.now() / 1000);
    const json = JSON.stringify(payload);

    const signStr = `${unixTimestamp}.${json}`;

    const signature = createHmac('sha256', secret).update(signStr).digest('hex');

    return {
      signature,
      timestamp: unixTimestamp,
    };
  }
}
```

---

## File: apps\webhook-worker\src\application\services\webhook-signer.test.ts

```typescript
import 'reflect-metadata';
import { createHmac } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { WebhookSignerService } from './webhook-signer.service';

describe('WebhookSignerService', () => {
  const service = new WebhookSignerService();
  const secret = 'test-secret-key';
  const payload = { event: 'user.created', id: '123' };

  it('should generate a valid HMAC-SHA256 signature', async () => {
    const fixedTimestamp = 1710946800;
    vi.useFakeTimers();
    vi.setSystemTime(new Date(fixedTimestamp * 1000));

    const { signature, timestamp } = await service.sign(payload, secret);

    const expectedRaw = `${fixedTimestamp}.${JSON.stringify(payload)}`;
    const expectedHmac = createHmac('sha256', secret).update(expectedRaw).digest('hex');

    expect(timestamp).toBe(fixedTimestamp);
    expect(signature).toBe(expectedHmac);

    vi.useRealTimers();
  });

  it('should produce different signatures for different secrets', async () => {
    const res1 = await service.sign(payload, 'secret-1');
    const res2 = await service.sign(payload, 'secret-2');

    expect(res1.signature).not.toBe(res2.signature);
  });
});
```

---

## File: apps\webhook-worker\src\infrastructure\redis\webhook-stream.handler.ts

```typescript
/** biome-ignore-all lint/security/noSecrets: Not Secret */

import type { StreamHandler } from '@axiom/core';
import { WebhookRepository } from '@axiom/database';
import { logger } from '@axiom/utils';
import { inject, singleton } from 'tsyringe';

@singleton()
export class WebhookStreamHandler implements StreamHandler {
  constructor(@inject(WebhookRepository) private readonly webhookRepository: WebhookRepository) {}

  async handle(
    eventName: string,
    payload: Record<string, unknown>,
    messageId: string,
  ): Promise<void> {
    const tenantId = payload.tenantId;

    if (!tenantId || typeof tenantId !== 'string') {
      logger.warn({ messageId, eventName }, '[WebhookHandler] Missing tenant context');
      return;
    }

    const targets = await this.webhookRepository.findAllByEvent(tenantId, eventName);

    if (targets.length === 0) return;

    for (const webhook of targets) {
      logger.info(
        {
          webhookId: webhook.id,
          url: webhook.url,
          eventName,
          tenantId,
        },
        '[WebhookHandler] Target identified for delivery',
      );
    }
  }
}
```

---

## File: docs\API_SECURITY.md

```markdown
# API Security & M2M Authentication

## 1. API Key Architecture

Axiom uses high-entropy API Keys for service-level authentication. Our implementation follows the "Secret Hashing" principle.

### Key Structure

- **Format:** `ax_live_[64_CHAR_HEX_SECRET]`
- **Prefix:** `ax_live_` (Used for secret scanning compatibility with GitHub/GitLab).
- **Entropy:** 32 bytes of random data generated via `node:crypto`.

## 2. Storage Strategy

**We never store raw API keys.**

1.  **Generation:** The `ApiKeyService` generates the `rawKey`.
2.  **Hashing:** We compute a **SHA-256** hash of the `rawKey`.
3.  **Persistence:** Only the `keyHash` and a `keyPreview` (e.g., `ax_live_********abcd`) are saved to the database.
4.  **Exposure:** The `rawKey` is returned to the user **exactly once** during creation.

## 3. Validation Flow

When a request arrives at the API:

1.  The incoming key is extracted from the `Authorization` header.
2.  The system computes the SHA-256 hash of the incoming key.
3.  A constant-time lookup is performed in the `api_keys` table using the computed hash.
4.  If a match is found, the request is scoped to the associated `tenantId`.

## 4. Security Recommendations

- **Rotation:** Keys should be rotated every 90 days.
- **Least Privilege:** Keys are currently scoped to the Tenant. Future iterations will support "Scoped Keys" (e.g., `read-only`).
- **Environment Isolation:** Use different keys for `development` and `production` environments.
```

---

## File: docs\README.md

```markdown
# Project Axiom

- **Status:** Active Development
- **Runtime Target:** Cloudflare Workers (Edge) & Node.js (Control Plane)
- **Architecture:** Distributed Monorepo

## 1. Overview

Axiom is a high-performance, edge-native Identity-as-a-Service (IDaaS) platform. It is engineered for zero-latency authentication, strict multi-tenant isolation, and radical data portability.

The system utilizes a **Data Plane / Control Plane** separation. The Data Plane (Authentication) runs on the Edge for global performance, while the Control Plane (Management) handles administrative logic and heavy compute.

## 2. Core Capabilities

- **Edge-Native Authentication**: Full authentication lifecycle (Registration, Login, Token Issuance) running on Cloudflare Workers.
- **Strict Multi-Tenancy**: Data isolation enforced via the `TenantScope` pattern and Row-Level Security logic in the repository layer.
- **Fractal Identity**: Support for multiple Organizations per user with context-specific permissions.
- **Split-Token Architecture**:
  - **Stateless Access Tokens**: PASETO v4 (Public) signed with Ed25519.
  - **Stateful Refresh Tokens**: Opaque, high-entropy tokens stored in `__Host-` prefixed HttpOnly cookies.
- **Multi-Factor Authentication (MFA)**: TOTP-based step-up authentication with backup code support.
- **Session Security**:
  - **Automatic Token Rotation**: Detects and prevents refresh token replay attacks.
  - **Device Fingerprinting**: Binds sessions to hardware/network signatures to detect hijacking.
- **Cryptographic Standards**:
  - Passwords hashed via **Argon2id** (WASM-optimized).
  - Key Management System (KMS) with support for active, standby, and retired keys.
- **Transactional Integrity**: Implements the **Unit of Work** pattern to ensure atomic database operations and side-effect consistency (Outbox pattern).
- **Social Identity Federation**: Supports OAuth 2.1 / OIDC providers (Google, GitHub) with automatic identity linking and database-driven configuration.

## 3. Documentation Map

The documentation is categorized by intent to help developers and architects navigate the system.

### 🏛️ Architecture (Design & Strategy)

_High-level design docs for understanding system topology and security._

- **[Monorepo Structure](./architecture/01-monorepo-structure.md)**: Workspace boundaries, dependency rules, and governance.
- **[Database Design](./architecture/02-database-design.md)**: Schema definitions, Unit of Work, and Repository patterns.
- **[Authentication Flow](./architecture/03-authentication-flow.md)**: Sequence of registration, login (including MFA), and token verification.
- **[Session Management](./architecture/04-session-management.md)**: Rotation logic, revocation, and cookie security.
- **[Security & Cryptography](./architecture/05-security-cryptography.md)**: KMS implementation and hashing standards.
- **[CQRS & Bus Architecture](./architecture/06-cqrs-bus-architecture.md)**: Internal messaging and transactional integrity.
- **[Fractal Identity & Context Switching](./architecture/07-fractal-identity.md)**: Hierarchical B2B authorization and token re-minting.
- **[Audit & Analytics Strategy](./architecture/08-audit-strategy.md)**: Columnar storage and high-velocity ingestion patterns.
- **[Webhook Dispatcher System](./architecture/09-webhook-dispatcher.md)**: Reliable event delivery and retry logic.

### 📘 Guides (Implementation)

_Practical details for backend developers building features._

- **[Database Schema Guide](./guides/01-database-schema.md)**: Naming conventions, relations, and enums.
- **[Error Handling](./guides/02-error-handling.md)**: Standardized `ApiError` usage and response envelopes.
- **[Configuration & Infrastructure](./guides/03-configuration-redis.md)**: Environment variables and Redis key factories.
- **[MFA Integration](./guides/04-mfa-integration.md)**: TOTP setup, activation, and verification flows.
- **[Universal Login UI (SSR Renderer)](./guides/05-theming-customization.md)**: Edge-rendered login pages with multi-tenant branding.
- **[RBAC Reference](./guides/06-rbac-reference.md)**: Default roles and granular permission keys.
- **[Billing & Subscriptions](./guides/07-billing-integration.md)**: Stripe synchronization, plan mapping, and entitlement enforcement.
- **[Audit Log Service](./guides/08-audit-log-service.md)**: ClickHouse integration and batching logic.
- **[Webhook Integration](./guides/09-webhook-integration.md)**: How to receive and verify Axiom webhooks.

### 📚 Reference

- **[Audit Event Dictionary](./reference/audit-events.md)**: Complete list of system events and metadata schemas.

### 🧪 Testing

_Standards for quality assurance and CI/CD._

- **[Testing Strategy](./testing/01-testing-strategy.md)**: Integration patterns, `TestContext`, and isolation.

## 4. Repository Structure

```text
.
├── apps/
│   └── auth-edge/       # Hono API running on Cloudflare Workers.
├── packages/
│   ├── config/          # System-wide constants and Enums.
│   ├── core/            # Business logic, Services, and Cryptography.
│   ├── database/        # Drizzle Schema, Repositories, and UoW.
│   └── utils/           # Shared Logger, Errors, and Environment validation.
├── docs/                # Architectural and Technical documentation.
└── tests/               # Global test configuration and infrastructure setup.
```

## 5. Governance & Quality

Axiom enforces strict architectural boundaries to ensure performance and security:

1.  **Edge Isolation**: The `auth-edge` application is forbidden from importing Node.js built-ins (`fs`, `crypto`, `net`).
2.  **Logic Flow**: Shared packages cannot depend on application-layer code.
3.  **Dead Code**: `Knip` is used to detect and remove unused exports and dependencies.
4.  **Performance**: `Biome` (Rust-based) handles all linting and formatting in milliseconds.

## 6. Development

```bash
# Install dependencies
pnpm install

# Start local Postgres/Redis
docker-compose up -d

# Run migrations
pnpm db:migrate

# Start Edge development server
pnpm dev

# Run full test suite
pnpm test
```
```

---

## File: docs\TENANT_LIFECYCLE.md

```markdown
# Tenant & Workspace Lifecycle

## 1. Overview

Axiom is a multi-tenant platform where every resource is owned by a `Tenant`. This document outlines the lifecycle of a tenant and the administrative operations managed by the Control Plane.

## 2. Creation Flow (Onboarding)

Tenants are created via the `CreateTenantCommand`. This is an atomic operation that ensures a workspace is ready for use immediately.

1.  **Command:** `CreateTenantCommand(name, slug)`
2.  **Validation:** The system enforces slug uniqueness at the database level.
3.  **Persistence:** A new record is inserted into the `tenants` table.
4.  **Event:** A `TENANT.CREATED` event is queued in the Outbox. This triggers downstream flows like:
    - Creating default RBAC roles.
    - Sending a "Welcome" email to the owner.
    - Provisioning initial usage quotas.

## 3. Branding & Customization

Tenants can customize their login experience via the `UpdateTenantBrandingCommand`.

- **Storage:** Branding data (colors, logo URLs) is stored in a `JSONB` column named `theme`.
- **Cache Invalidation:** Because the Edge runtime (Cloudflare) caches branding data in Redis for performance, the Control Plane emits a `TENANT.BRANDING_UPDATED` event.
- **The "Poke" Pattern:** The Outbox Processor listens for this event and executes a `DEL tenant:config:{id}` in Redis, forcing the Edge to fetch the fresh branding on the next request.

## 4. Custom Domain Verification

To use a custom domain (e.g., `auth.acme.com`), tenants must prove ownership via DNS.

1.  **Token Generation:** Axiom provides a token: `axiom-verification=[UNIQUE_TOKEN]`.
2.  **DNS Requirement:** The tenant must add this as a `TXT` record on their root domain.
3.  **Verification Logic:** The `DomainVerificationService` performs an asynchronous DNS lookup using the `node:dns` module.
4.  **Result:** If the record is found, the domain status is updated to `verified`, allowing traffic to be routed.
```

---

## File: docs\api\auth-v1.yaml

```yaml
openapi: 3.0.3
info:
  title: Axiom Auth API
  version: 1.0.0
  description: The Edge-native authentication API for Axiom. Handles registration, login, MFA, and token issuance.
servers:
  - url: https://auth.axiom.com/v1
    description: Production Edge
  - url: http://localhost:8787/v1
    description: Local Development
components:
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: PASETO
    CookieAuth:
      type: apiKey
      in: cookie
      name: __Host-refresh_token
  schemas:
    User:
      type: object
      properties:
        id:
          type: string
          format: uuid
        tenantId:
          type: string
          format: uuid
        email:
          type: string
          format: email
        name:
          type: string
          nullable: true
        role:
          type: string
          enum: [admin, member, moderator]
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time
    ErrorResponse:
      type: object
      properties:
        success:
          type: boolean
          example: false
        error:
          type: string
        message:
          type: string
        code:
          type: string
        traceId:
          type: string
paths:
  /health:
    get:
      summary: Health Check
      responses:
        '200':
          description: OK
  /auth/register:
    post:
      summary: Register a new user
      parameters:
        - in: header
          name: X-Tenant-Id
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [email, password]
              properties:
                email:
                  type: string
                  format: email
                password:
                  type: string
                  minLength: 8
                name:
                  type: string
      responses:
        '201':
          description: User created successfully
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                    example: true
                  message:
                    type: string
                  code:
                    type: string
                  data:
                    $ref: '#/components/schemas/User'
        '400':
          description: Validation Error
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'
  /auth/login:
    post:
      summary: Authenticate a user
      parameters:
        - in: header
          name: X-Tenant-Id
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [email, password]
              properties:
                email:
                  type: string
                  format: email
                password:
                  type: string
      responses:
        '200':
          description: Login successful or MFA required
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                    example: true
                  message:
                    type: string
                  code:
                    type: string
                  data:
                    type: object
                    properties:
                      mfaRequired:
                        type: boolean
                      user:
                        $ref: '#/components/schemas/User'
                      accessToken:
                        type: string
                      mfaToken:
                        type: string
        '401':
          description: Unauthorized
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'
  /auth/mfa/verify:
    post:
      summary: Verify MFA token and code
      parameters:
        - in: header
          name: X-Tenant-Id
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [mfaToken, code]
              properties:
                mfaToken:
                  type: string
                code:
                  type: string
      responses:
        '200':
          description: MFA verification successful
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                    example: true
                  message:
                    type: string
                  code:
                    type: string
                  data:
                    type: object
                    properties:
                      user:
                        $ref: '#/components/schemas/User'
                      accessToken:
                        type: string
        '401':
          description: Invalid MFA code or token
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'
  /auth/refresh:
    post:
      summary: Refresh Access Token
      security:
        - CookieAuth: []
      parameters:
        - in: header
          name: X-Tenant-Id
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Token refreshed
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                    example: true
                  message:
                    type: string
                  code:
                    type: string
                  data:
                    type: object
                    properties:
                      accessToken:
                        type: string
        '401':
          description: Invalid Session
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'
  /auth/logout:
    post:
      summary: Logout
      security:
        - CookieAuth: []
      parameters:
        - in: header
          name: X-Tenant-Id
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Logged out successfully
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                    example: true
                  message:
                    type: string
                  code:
                    type: string
                  data:
                    type: object
  /auth/social/{provider}:
    get:
      summary: Initiate Social Login
      parameters:
        - in: header
          name: X-Tenant-Id
          required: true
          schema:
            type: string
            format: uuid
        - in: path
          name: provider
          required: true
          schema:
            type: string
            enum: [google, github]
        - in: query
          name: redirect_to
          required: false
          schema:
            type: string
      responses:
        '302':
          description: Redirect to OAuth provider
  /auth/callback/{provider}:
    get:
      summary: OAuth Provider Callback
      parameters:
        - in: path
          name: provider
          required: true
          schema:
            type: string
            enum: [google, github]
        - in: query
          name: code
          required: true
          schema:
            type: string
        - in: query
          name: state
          required: true
          schema:
            type: string
      responses:
        '302':
          description: Redirect to application
  /mfa/setup:
    post:
      summary: Initiate MFA Setup
      security:
        - BearerAuth: []
      parameters:
        - in: header
          name: X-Tenant-Id
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: MFA setup initiated
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                    example: true
                  message:
                    type: string
                  code:
                    type: string
                  data:
                    type: object
                    properties:
                      qrCode:
                        type: string
                      secret:
                        type: string
  /mfa/activate:
    post:
      summary: Activate MFA
      security:
        - BearerAuth: []
      parameters:
        - in: header
          name: X-Tenant-Id
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [code]
              properties:
                code:
                  type: string
      responses:
        '200':
          description: MFA activated
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                    example: true
                  message:
                    type: string
                  code:
                    type: string
                  data:
                    type: object
                    properties:
                      backupCodes:
                        type: array
                        items:
                          type: string
  /login:
    get:
      summary: Render the Universal Login Page
      description: Returns the server-side rendered HTML login form for the scoped tenant.
      responses:
        '200':
          description: The HTML login page
          content:
            text/html:
              schema:
                type: string
  /register:
    get:
      summary: Render the Universal Registration Page
      description: Returns the server-side rendered HTML registration form for the scoped tenant.
      responses:
        '200':
          description: The HTML registration page
          content:
            text/html:
              schema:
                type: string
```

---

## File: docs\architecture\01-monorepo-structure.md

```markdown
# Architecture: Monorepo Structure & Governance

## 1. Overview

Axiom utilizes **Turborepo** to manage a high-performance monorepo. The structure is designed to enforce strict boundaries between the "Edge Runtime" (Cloudflare) and the "Node.js Runtime" (Control Plane/Tooling). We utilize **Dependency Cruiser** and **Biome** to programmatically enforce these boundaries.

## 2. Key Components

The repository is divided into two primary workspace categories:

### `apps/*` (Deployable Units)

- **`apps/auth-edge`**:
  - **Runtime**: Cloudflare Workers (V8 Isolate).
  - **Constraints**: strictly forbids Node.js built-in modules (`fs`, `crypto`, `net`).
  - **Responsibility**: Public Authentication API (Login, Register, MFA, Token Verification).
- **`apps/control-plane`** (Planned):
  - **Runtime**: Node.js.
  - **Responsibility**: Heavy administrative tasks, background jobs.

### `packages/*` (Shared Logic)

- **`packages/core`**:
  - Pure business logic (Services). Platform-agnostic where possible.
  - Contains `AuthService`, `TokenService`, `KeyService`, `MfaService`.
- **`packages/database`**:
  - Drizzle ORM schemas, migrations, and repositories.
  - Contains `UnitOfWork`, `TenantScope`, `UserRepository`, `BackupCodeRepository`.
- **`packages/utils`**:
  - Shared utilities, logging (`pino`), custom error classes (`ApiError`), and environment loaders.
- **`packages/config`**:
  - Shared constants (Enums, Configuration objects) to prevent magic strings.

## 3. Architecture & Data Flow

### Build Pipeline

Turborepo (`turbo.json`) orchestrates the build:

1.  **Input**: Source code in `apps` and `packages`.
2.  **Process**:
    - **`build`**: Runs in parallel. Depends on `^build` (dependencies must build first).
    - **`typecheck`**: Runs `tsc --noEmit` across all workspaces.
3.  **Output**: Distributable assets in `dist/` folders.

## 4. Implementation Details

### Dependency Rules

We enforce strict dependency rules via `.dependency-cruiser.js`:

1.  **Edge Isolation**: `apps/auth-edge` cannot import modules that rely on Node.js runtime specificities (e.g., `ioredis` is wrapped/adapted, `pg` is replaced by `postgres-js`).
2.  **Upstream Protection**: Shared packages (`packages/*`) cannot import from Applications (`apps/*`). Logic flows strictly downwards.

### Tooling Standard

- **Package Manager**: `pnpm` (v10+) for strict hoisting and workspace management.
- **Linter/Formatter**: `Biome.js` replaces ESLint/Prettier for speed and unified configuration (`biome.json`).
- **Dead Code Elimination**: `Knip` runs in CI to detect unused exports and dependencies across workspaces.
```

---

## File: docs\architecture\02-database-design.md

```markdown
# Architecture: Database Design & Access Patterns

## 1. Overview

Axiom uses **PostgreSQL** (via Neon/Drizzle) as its primary relational store. The architecture is designed to enforce strict multi-tenancy at the query level and ensure transactional integrity for complex business operations via the Repository and Unit of Work patterns.

## 2. Key Components

- **`UnitOfWork`**: Manages database transactions and ensures atomic side effects.
- **`TenantScope`**: A logical wrapper that injects `tenant_id` into repositories to prevent cross-tenant data leaks.
- **Repositories**:
  - **`UserRepository`**: Handles User and Identity creation/retrieval scoped to a tenant.
  - **`BackupCodeRepository`**: Manages hashed MFA backup codes.
  - **`OutboxRepository`**: Manages the persistence of events that must be published to Redis.

## 3. Architecture & Data Flow

### The Transactional Outbox Pattern

1. **Transaction Start**: The `UnitOfWork` opens a Postgres transaction.
2. **Business Logic**: The `AuthService` calls `scope.users.create()` and `scope.users.createIdentity()`.
3. **Event Staging**: A `USER.REGISTERED` event is queued in the `TenantScope`.
4. **Commit**: The UoW writes the event to the `outbox` table and commits the transaction simultaneously.
5. **Publishing**: The `outboxProcessor` middleware reads the table and publishes to Redis _after_ the DB commit is successful.

## 4. Implementation Details

- **ORM**: Drizzle ORM is used for type-safe SQL and schema relations.
- **Migrations**: Managed via `drizzle-kit` with SQL files stored in `packages/database/drizzle`.
- **Repository Pattern**: All data access is abstracted into specific repositories (e.g., `UserRepository`, `KeyRepository`) to keep the `TenantScope` and `AuthService` clean and focused on orchestration.

## 5. Security Considerations

- **Logical Isolation**: Every table contains a `tenant_id`. The `TenantScope` ensures that developers cannot easily query data without a tenant filter via the repositories.
- **Outbox Sweeper Resilience**: The `OutboxSweeperService` exists to pick up and publish any "stale" events that failed to publish during the initial request.
- **Key Grace Periods**: The `keys` table supports a `retired` status. The `KeyRepository` allows verification against `retired` keys to prevent authentication downtime during rotation.
```

---

## File: docs\architecture\03-authentication-flow.md

```markdown
# Architecture: Authentication Flow

## 1. Overview

Axiom implements a split-token architecture with support for Multi-Factor Authentication (MFA).

1.  **Access Tokens**: Short-lived, stateless **PASETO v4** tokens (Public) signed with Ed25519.
2.  **Refresh Tokens**: Long-lived, stateful opaque tokens stored in **HttpOnly cookies**.
3.  **MFA Pending Tokens**: Short-lived, restricted PASETO tokens used during the MFA step-up process.

## 2. Key Components

- **`AuthService`**: Orchestrates the login/registration logic.
- **`TokenService`**: Handles signing and verification of PASETO tokens.
- **`MfaService`**: Validates TOTP codes and manages backup codes.

## 3. Architecture & Data Flow

### Registration Flow (`POST /v1/auth/register`)

1.  **Validation**: `Valibot` validates email format and password complexity.
2.  **Hashing**: `PasswordService` hashes the password using **Argon2id**.
3.  **Transaction**:
    - `UserRepository` checks for existing email within the `tenant_id`.
    - Inserts `User` record.
    - Inserts `Identity` record.
    - Queues `USER.REGISTERED` event.
4.  **Response**: Returns the created user object.

### Login Flow (`POST /v1/auth/login`)

1.  **Lookup**: `UserRepository` fetches user and identity by email + tenant.
2.  **Verification**: Verifies password against stored hash.
3.  **MFA Check**:
    - The system checks `mfa_factors` for an active factor.
    - **If MFA Active**:
      - Issues a `mfa_pending` scoped PASETO token.
      - Returns `200 OK` with `{ mfaRequired: true, mfaToken: "..." }`.
    - **If MFA Inactive**:
      - Proceeds to **Session Creation**.

### MFA Verification Flow (`POST /v1/auth/mfa/verify`)

1.  **Input**: Client sends `mfaToken` and `code` (TOTP or Backup Code).
2.  **Token Check**: `TokenService` verifies the `mfaToken` has the `mfa_pending` scope.
3.  **Code Check**: `MfaService` verifies the TOTP code or checks against `BackupCodeRepository`.
4.  **Session Creation**:
    - Generates Refresh Token (stored in `sessions` table as hash).
    - Sets `__Host-refresh_token` cookie.
    - Mints Access Token.
5.  **Response**: Returns Access Token and User profile.

## 4. Implementation Details

- **Token Format**: PASETO v4 (Public).
- **Verification Strategy**:
  - Extract `kid` (Key ID) from the token footer.
  - `KeyService` fetches the corresponding Public Key.
  - Verify signature, expiration, and issuer.

## 5. Security Considerations

- **MFA Scope**: The `mfa_pending` token cannot be used to access protected API resources; it is strictly for the `/mfa/verify` endpoint.
- **Brute Force**: Rate limiting is applied to the login and verify endpoints to prevent code guessing.

## 6. Social Authentication Flow (OAuth/OIDC)

1. **Redirect** – The client initiates authentication by hitting the social login endpoint (e.g., `/v1/auth/social/google`). The system generates a high-entropy `nonce`, signs a `state` payload containing the `tenantId` and `redirectTo` URL for CSRF protection, and redirects the user to the OAuth provider's authorization page.

2. **Callback** – After the user authenticates, the provider redirects back to `/v1/auth/callback/{provider}` with an authorization `code` and the `state`. The system verifies the `state` signature against the `AUTH_PEPPER`, validates the nonce, and exchanges the `code` for an OIDC Access Token to retrieve the user's verified email and provider ID.

3. **Identity Linking** – The system attempts to match the profile to an existing user record by email within the scoped tenant.
   - **Match Found**: If the user exists but lacks an identity for this provider, a new `Identity` record is created and linked to the existing `User`.
   - **No Match**: A new `User` record and the associated `Identity` record are created atomically within a `UnitOfWork`.
   - **Finalization**: A stateful session is established, and a stateless PASETO v4 token is issued.
```

---

## File: docs\architecture\04-session-management.md

```markdown
# Architecture: Session Management

## 1. Overview

Axiom utilizes a **Split-Token Architecture** to maintain user sessions. This model balances the high-performance requirements of global API authorization (stateless) with the security requirements of session control and revocation (stateful).

## 2. Key Components

- **Access Token**: A short-lived (15 min) stateless PASETO v4 token used for API authorization.
- **Refresh Token**: A long-lived (30 day) opaque high-entropy token stored in a secure cookie.
- **`SessionService`**: Manages the lifecycle, hashing, and database persistence of sessions.
- **`CookieService`**: Manages the injection and clearing of the `__Host-` prefixed cookies on the Edge.

## 3. Architecture & Data Flow

### The Refresh Loop (Token Rotation)

1. **Request**: The client sends a `POST /v1/auth/refresh` request. The browser automatically includes the `__Host-refresh_token` cookie.
2. **Validation**: The system hashes the provided token and queries the `sessions` table.
3. **Rotation**:
   - The existing session record is **immediately deleted** from the database.
   - A brand-new Refresh Token and Session record are generated.
4. **Response**: The server returns a new Access Token (JSON) and sets a new Refresh Token (Cookie).

## 4. Implementation Details

- **Cookie Security**: Cookies are configured with `HttpOnly`, `Secure`, `SameSite=Lax`, and the `__Host-` prefix to prevent XSS, CSRF, and subdomain shadowing.
- **Device Fingerprinting**: Every session is bound to a fingerprint generated via `SHA-256(IP Address + User-Agent)`. If a refresh request comes from a different fingerprint, the session is revoked.
- **Storage**: Only the **SHA-256 hash** of the Refresh Token is stored in the database.

## 5. Security Considerations

- **Replay Attack Detection**: Because tokens are rotated (deleted) upon use, an attacker attempting to use a stolen, previously-used token will fail the database lookup.
  - _Note_: Currently, this breaks the specific session chain. A future "Family Revocation" feature is planned to invalidate all user sessions upon replay detection.
- **Session Hijacking**: Fingerprint validation ensures that a stolen cookie cannot be easily used from a different network or device context.
```

---

## File: docs\architecture\05-security-cryptography.md

```markdown
# Architecture: Security & Cryptography

## 1. Overview

Axiom's security architecture is designed for the hostile environment of the public internet. We prioritize standard algorithms, secure defaults, and strict key management.

## 2. Key Management System (KMS)

We implement a custom KMS backed by Postgres and Redis.

- **Algorithm**: **Ed25519** (EdDSA) for signing and verification.
- **Storage**:
  - Keys are generated via `node:crypto` (or Web Crypto API).
  - Private Keys are stored as JWKs in the `keys` table.
  - Active keys are cached in Redis for performance.
- **Rotation**:
  - Keys have a status: `active`, `standby`, or `retired`.
  - `KeyService` supports rotating keys. New tokens are signed with the new `active` key, while the verification logic can still resolve `retired` keys (until they are purged) to prevent downtime during rotation.
- **JWKS Endpoint**: Public keys are exposed at `/.well-known/jwks.json` to allow downstream services to verify tokens offline.

## 3. Password Security

- **Algorithm**: **Argon2id**.
- **Configuration**:
  - Memory: 64 MB (`m=65536`)
  - Iterations: 3 (`t=3`)
  - Parallelism: 1 (`p=1`)
- **Implementation**: We use `hash-wasm` to ensure high-performance execution within the Cloudflare Workers environment, which does not support native Node.js C++ bindings for Argon2.

## 4. HTTP Security Headers

The `auth-edge` application enforces strict security headers via middleware on every response:

- **Content-Security-Policy (CSP)**: `default-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`.
- **HSTS**: Enforced via Cloudflare configuration.
- **X-Content-Type-Options**: `nosniff`.
- **X-Frame-Options**: `DENY`.
- **Referrer-Policy**: `no-referrer`.

## 5. Rate Limiting

- **Implementation**: Sliding Window Log algorithm implemented via **Redis Lua Scripts**.
- **Granularity**: Rate limits are applied per IP address.
- **Storage**: Redis (Upstash/IoRedis).
- **Headers**: `Retry-After` is sent when limits are exceeded (`429 Too Many Requests`).
```

---

## File: docs\architecture\06-cqrs-bus-architecture.md

```markdown
# Axiom Control Plane: CQRS & Bus Architecture

## 1. Overview

The Axiom Control Plane is built on the **Command Query Responsibility Segregation (CQRS)** pattern. This architecture enforces a strict separation between operations that modify state (**Commands**) and operations that retrieve data (**Queries**).

By segregating these concerns, we ensure that our write logic is transactional and consistent, while our read logic remains lightweight and highly performant.

---

## 2. The Command Bus (Writes)

Commands represent a specific business intent to change the system state (e.g., `CreateTenant`, `UpdateBranding`).

### 2.1. Transactional Integrity

Every command executed through the `CommandBus` is automatically wrapped in a **PostgreSQL Transaction** via the `UnitOfWork`.

- **Atomicity:** If any part of a command handler fails, the entire database transaction is rolled back.
- **Isolation:** Changes made during a command are not visible to other operations until the command successfully completes.

### 2.2. Execution Flow

1.  **Dispatch:** The application calls `commandBus.execute(new MyCommand())`.
2.  **Resolution:** The Bus uses `tsyringe` to resolve the registered `CommandHandler`.
3.  **Transaction Start:** The `UnitOfWork` opens a new database connection and starts a transaction.
4.  **Scope Creation:** A `TenantScope` is created, providing the handler with a transactional database client and an event queue.
5.  **Handling:** The Handler executes the business logic using the provided scope.
6.  **Event Staging:** Any events queued via `scope.queueEvent()` are prepared for the Outbox.
7.  **Commit/Rollback:**
    - If successful: The DB changes and the Outbox events are committed together.
    - If failure: Everything is discarded; the system state remains unchanged.

---

## 3. The Query Bus (Reads)

Queries are read-only operations used to fetch data for the UI or external APIs (e.g., `GetUserQuery`).

### 3.1. Performance Optimization

Unlike Commands, Queries **do not** use the `UnitOfWork` transaction wrapper. This reduces overhead on the database and prevents unnecessary locks, allowing for high-concurrency read access.

### 3.2. Data Transfer Objects (DTOs)

Query Handlers are strictly forbidden from returning raw Database Entities. They must return **DTOs**—plain objects tailored to the needs of the consumer. This prevents internal database schema details from leaking into the API layer.

---

## 4. The Transactional Outbox Pattern

A critical feature of our Bus architecture is the **Outbox Pattern**. This ensures that side effects (like invalidating a Redis cache or sending an email) only happen if the database update succeeds.

1.  **Stage:** Inside a Handler, we call `scope.queueEvent('NAME', payload)`.
2.  **Persist:** The `UnitOfWork` saves this event into the `outbox` table as part of the SQL transaction.
3.  **Process:** An asynchronous `outboxProcessor` (Middleware or Worker) reads the table and dispatches the event to Redis Streams.

---

## 5. Real-World Example: `CreateTenant`

The `CreateTenant` flow demonstrates the power of this architecture:

1.  **Command:** `CreateTenantCommand('Acme', 'acme-slug')` is dispatched.
2.  **Handler:** `CreateTenantHandler` inserts a row into the `tenants` table.
3.  **Event:** The handler queues `TENANT.CREATED`.
4.  **Safety:** If the slug `'acme-slug'` already exists, the database throws a unique constraint error. The `CommandBus` catches this, rolls back the transaction, and the `TENANT.CREATED` event is **never** saved to the outbox.

---

## 6. Developer Implementation Guide

### Adding a New Feature

1.  **Define the Command/Query:** Create an immutable class in `src/application/commands` or `src/application/queries`.
2.  **Implement the Handler:** Create a class decorated with `@singleton()` that implements `CommandHandler` or `QueryHandler`.
3.  **Register:** Add the mapping to the `bootstrap` function in `src/index.ts`:
    ```typescript
    container.resolve(CommandBus).register(MyCommand, MyHandler);
    ```

### Testing Standards

Every handler must have an associated `.spec.ts` file that verifies:

- **Success:** Data is persisted and events are queued.
- **Rollback:** No data is persisted if an error is thrown.
- **Isolation:** The handler only affects the data it is authorized to touch.
```

---

## File: docs\architecture\07-fractal-identity.md

```markdown
# Architecture: Fractal Identity & Context Switching

## 1. Overview

In Project Axiom, identity is not a flat attribute. We utilize a **Fractal Identity** model where a single User (authenticated globally within a Tenant) can operate across multiple **Organizations** (teams or workspaces) with distinct authority levels in each.

To maintain zero-latency performance at the Edge, we use **Claims-Based Authorization** via **Context Switching**.

## 2. The Context Switching Flow

Instead of checking the database for permissions on every request, we perform a "Context Switch" when the user selects an organization:

1.  **Request**: The client calls `POST /v1/auth/org/switch` with a target `orgId`.
2.  **Verification**: The `AuthService` verifies the user's membership in that specific organization.
3.  **Flattening**: The system retrieves all permissions associated with the user's role in that org and flattens them into a simple array of strings.
4.  **Re-minting**: A new PASETO access token is issued, "baking" the `orgId` and `orgPermissions` into the token claims.
5.  **Persistence**: The client uses this new token for all subsequent requests to that organization.

## 3. Token Claims Structure

A context-aware token contains the following specialized claims:

```json
{
  "sub": "user_uuid",
  "tid": "tenant_uuid",
  "orgId": "org_uuid",
  "orgRole": "Admin",
  "orgPermissions": ["org:delete", "member:invite", "member:read"]
}
```

## 4. Security & Performance Benefits

- **Stateless Enforcement**: Our Edge runtime (`auth-edge`) can authorize requests in sub-milliseconds by simply checking if a permission string exists in the token's `orgPermissions` array.
- **Zero Database Overhead**: No SQL joins are required for authorization after the initial context switch.
- **Cryptographic Integrity**: Because the token is signed with Ed25519, the permissions cannot be tampered with by the client.
- **Atomic Revocation**: If a user is removed from an organization, their context-specific token is invalidated during the next session refresh or via a global revocation event.
```

---

## File: docs\architecture\08-audit-strategy.md

```markdown
# Architecture: Audit & Analytics Strategy

## 1. The Fundamental Conflict: OLTP vs. OLAP

In Project Axiom, we distinguish between two types of data workloads:

1.  **OLTP (Online Transactional Processing)**: Managed by PostgreSQL. This is for "Current State" data where we need ACID compliance, high-frequency small updates, and strict relational integrity (e.g., changing a user's password).
2.  **OLAP (Online Analytical Processing)**: Managed by ClickHouse. This is for "Historical State" data where we need to scan billions of rows to find patterns, calculate aggregates, or reconstruct a timeline (e.g., "Find all failed logins in the EU region").

**Strategy**: We never allow OLAP workloads to run on our OLTP database. Running heavy analytical queries on Postgres would lock tables and degrade the performance of our primary authentication flow.

## 2. Storage Strategy: Columnar vs. Row-Based

### The Row-Based Problem (Postgres)

In Postgres, data is stored in rows. If a table has 50 columns and you only want to see the `timestamp` and `event_name`, Postgres still reads the entire row from disk. For 100 million rows, this results in massive, unnecessary I/O.

### The Columnar Solution (ClickHouse)

ClickHouse stores data in columns. If you query only two columns, ClickHouse only reads those two files from the disk.

- **Compression**: Because data in a column is of the same type (e.g., all UUIDs or all Timestamps), ClickHouse can compress it by 10x-100x more effectively than Postgres.
- **Performance**: This allows us to perform "Full Table Scans" across hundreds of millions of records in milliseconds.

## 3. Ingestion Strategy: The Compacting Buffer

ClickHouse is optimized for large, sequential writes. Writing one row at a time (as we do in Postgres) is an anti-pattern that leads to "Too Many Parts" errors and system instability.

**The Axiom Ingestion Pipeline**:

1.  **Emission**: The Edge/Control Plane emits a small event to **Redis Streams**. This is a non-blocking, O(1) operation.
2.  **Collection**: The **Audit Worker** pulls these events and stores them in a local memory buffer.
3.  **Compaction**: Once the buffer hits 1,000 records or 5 seconds have passed, the worker "compacts" these into a single block.
4.  **Commit**: The block is sent to ClickHouse in one atomic `INSERT`.

## 4. Physical Data Layout (MergeTree)

We utilize the `MergeTree` engine with a specific physical layout to optimize for B2B SaaS requirements:

- **Partitioning (`PARTITION BY toYYYYMM(timestamp)`)**: We physically separate data by month. This allows us to implement a "Rolling Window" retention policy. To delete data older than 1 year, we simply drop the partition folder, which is an instant operation that doesn't use CPU-heavy `DELETE` queries.
- **Ordering (`ORDER BY (tenant_id, timestamp)`)**: Data is sorted on disk first by `tenant_id`. This ensures that in a multi-tenant environment, Sarah's data (Acme Corp) is physically located next to other Acme Corp data, minimizing disk head movement during her queries.

## 5. Scalability & Resilience

- **Horizontal Scaling**: If the volume of events increases, we can increase the number of Redis Streams shards and add more Audit Workers.
- **Backpressure**: If ClickHouse is temporarily down, events simply accumulate in the Redis Stream (which is persistent). Once ClickHouse returns, the workers resume consumption without data loss.
- **Decoupling**: The user's authentication request never waits for ClickHouse. If the Audit Service is slow, the user's login is still instant.
```

---

## File: docs\architecture\09-webhook-dispatcher.md

```markdown
# Architecture: Webhook Dispatcher System

## 1. Overview

The Webhook Dispatcher is a resilient, asynchronous service responsible for delivering system events (e.g., `USER.REGISTERED`) to external tenant-defined URLs. It ensures "At Least Once" delivery through a robust retry mechanism and protects data integrity using cryptographic signatures.

## 2. Key Components

- **Webhook Worker (`apps/webhook-worker`)**: The standalone Node.js runtime that consumes the event stream.
- **Webhook Repository**: Manages the `tenant_webhooks` table and performs JSONB containment queries to find event subscribers.
- **Webhook Signer Service**: Computes HMAC-SHA256 signatures to allow recipients to verify the sender.
- **Webhook Dispatcher Service**: Manages the HTTP lifecycle, including exponential backoff and retry logic.

## 3. Architecture & Data Flow

1. **Trigger**: An internal service emits an event to the `stream:auth:events` Redis Stream.
2. **Consumption**: The Webhook Worker pulls the event from the stream.
3. **Lookup**: The `WebhookStreamHandler` queries the database for all webhooks registered by the `tenantId` that are subscribed to that specific `eventName`.
4. **Signing**: For each target, the `WebhookSignerService` generates a signature using the tenant's unique secret.
5. **Delivery**: The `WebhookDispatcher` sends an HTTP POST. If the recipient returns a non-2xx status or the network fails, it retries up to 5 times with increasing delays.

## 4. Implementation Details

- **Pattern**: Transactional Outbox (at the source) + Competing Consumers (at the worker).
- **Security**: HMAC-SHA256 with timestamp-prefixed payloads to prevent replay attacks.
- **Resilience**: Exponential backoff formula: $1000ms \times 2^{attempt}$.

## 5. Security Considerations

- **Secret Management**: Webhook secrets are stored in the database. They should be treated as sensitive as passwords.
- **SSRF Protection**: The Dispatcher should eventually be restricted to only call public IP addresses to prevent Server-Side Request Forgery against internal infrastructure.
```

---

## File: docs\guides\01-database-schema.md

```markdown
# Guide: Database Schema & Conventions

## 1. Overview

Axiom uses **PostgreSQL** managed by **Drizzle ORM**. The schema is defined in `packages/database/src/schema.ts`. We adhere to strict naming conventions to ensure consistency between the SQL layer (snake_case) and the TypeScript application layer (camelCase).

## 2. Key Components

- **`packages/database`**: Contains all schema definitions and migrations.
- **`@axiom/config`**: Contains Enums used in the schema (`UserRole`, `MfaStatus`, etc.).

## 3. Core Schema Patterns

### Multi-Tenancy (`tenant_id`)

- **Rule**: Every entity that belongs to a customer **MUST** have a `tenant_id` column.
- **Referential Integrity**: `tenant_id` always references `tenants.id` with `onDelete: 'cascade'`.

## 4. Key Tables

| Table                      | Description                                                                 | Key Columns                                 |
| :------------------------- | :-------------------------------------------------------------------------- | :------------------------------------------ |
| **`tenants`**              | The root container for data.                                                | `slug` (unique), `name`                     |
| **`users`**                | Profiles within a tenant.                                                   | `email`, `role` (default: 'member')         |
| **`identities`**           | Auth credentials (password/social).                                         | `provider` ('email'), `password_hash`       |
| **`sessions`**             | Active refresh sessions.                                                    | `token_hash`, `device_fingerprint`          |
| **`keys`**                 | KMS storage (Ed25519).                                                      | `public_key`, `private_key`, `status`       |
| **`mfa_factors`**          | TOTP secrets.                                                               | `secret`, `status` ('pending'/'active')     |
| **`backup_codes`**         | Hashed recovery codes.                                                      | `code_hash`, `used_at`                      |
| **`outbox`**               | Event bus buffer.                                                           | `event_name`, `payload`, `status`           |
| **`tenant_oauth_configs`** | Stores provider-specific credentials (Client ID/Secret) scoped to a tenant. | `tenant_id` (FK), `provider` (Unique Index) |

## 5. Implementation Details

### Enums

Enums are defined in `packages/config` and imported into the schema.

- **`UserRole`**: `'admin'`, `'member'`, `'moderator'`
- **`MfaStatus`**: `'pending'`, `'active'`
- **`OutboxStatus`**: `'PENDING'`, `'PROCESSED'`
```

---

## File: docs\guides\02-error-handling.md

```markdown
# Guide: Error Handling & API Responses

## 1. Overview

Axiom uses a centralized error handling strategy to ensure consistent API responses. We do not throw generic `Error` objects; we throw typed `ApiError` instances that map to specific standardized messages defined in `@axiom/utils`.

## 2. The `ApiError` Class

Located in `packages/utils/src/errors.ts`.

When business logic fails, throw an `ApiError` with a **Message Key**:

```typescript
import { ApiError } from '@axiom/utils';

// Throwing a known error
throw new ApiError('AUTH.INVALID_CREDENTIALS');

// Throwing with an underlying cause (for internal logging)
throw new ApiError('SYSTEM.INTERNAL_ERROR', originalError);
```

## 3. Message Registry (`MESSAGES`)

Located in `packages/utils/src/lib/messages.ts`.

This file acts as the "Source of Truth" for all API outcomes. It groups messages by category (`AUTH`, `SYSTEM`, `JWKS`).

**Structure:**

```typescript
export const MESSAGES = {
  AUTH: {
    INVALID_SESSION: {
      status: 401,
      message: 'Session is invalid or expired',
      code: 'INVALID_SESSION',
    },
    // ...
  },
} as const;
```

## 4. Standard Response Envelope

All API responses (Success and Failure) follow the `ApiResponse<T>` interface defined in `packages/utils/src/types.ts`.

### Success Response (HTTP 2xx)

```json
{
  "success": true,
  "data": { "user": { "id": "..." } },
  "message": "Login successful",
  "code": "LOGIN_SUCCESS",
  "meta": { "page": 1 } // Optional
}
```

### Error Response (HTTP 4xx/5xx)

The global error handler in `apps/auth-edge` automatically catches errors and formats them:

```json
{
  "success": false,
  "error": "ApiError",
  "message": "Session is invalid or expired",
  "code": "INVALID_SESSION",
  "traceId": "req_123abc"
}
```

## 5. Frontend Consumption

Frontend clients should parse errors using the **`code`** field, not just the HTTP status or the human-readable message.

- **DO NOT** match against `message` string (it may change).
- **DO** match against `code` (e.g., `if (res.code === 'AUTH.SESSION_HIJACKED') logout()`).
```

---

## File: docs\guides\03-configuration-redis.md

```markdown
# Guide: Configuration & Infrastructure

## 1. Environment Variables

Axiom uses `dotenv` and `zod` for strict environment validation. The schema is defined in `packages/utils/src/config/env.ts`.

| Variable               | Description                                      | Required? |
| :--------------------- | :----------------------------------------------- | :-------- |
| **`DATABASE_URL`**     | PostgreSQL connection string (`postgres://...`). | Yes       |
| **`EDGE_REDIS_URL`**   | Upstash/Redis HTTP URL for Edge runtime.         | Yes       |
| **`EDGE_REDIS_TOKEN`** | Upstash/Redis Auth Token.                        | Yes       |
| **`AUTH_PEPPER`**      | Secret string for Argon2id password hashing.     | Yes       |
| **`APP_ENV`**          | `development`, `production`, or `test`.          | Yes       |
| **`ALLOWED_ORIGINS`**  | Comma-separated list of CORS origins.            | Yes       |

## 2. Redis Key Strategy

To prevent key collisions and ensure type safety, we use a central key factory located in `packages/core/src/infrastructure/redis/utils/keys.ts`. **Do not use raw string literals for Redis keys.**

### `CacheKeys` Factory

- **KMS (Key Management)**
  - `kms:private:active` -> Current signing key.
  - `kms:jwks` -> Cached JWKS JSON.
  - `kms:rotation:lock` -> Distributed lock for key rotation.

- **Auth**
  - `auth:session:{sessionId}` -> Cached session data.
  - `auth:ratelimit:{ip}` -> Sliding window log for IP.

- **Streams**
  - `stream:auth:events` -> The main event bus stream.

## 3. Shared Configuration Constants

Business logic configuration and Enums are centralized in `packages/config/src/index.ts`.

### Configuration Objects

#### `KMS_CONFIG`

- **Rotation Interval**: 30 days.
- **Grace Period**: 7 days (old keys remain valid for verification).
- **Cache TTL**:
  - Private Key: 1 hour.
  - Public Key: 24 hours.

#### `RATE_LIMIT_CONFIG`

- **Default**: 10 requests per 60 seconds.
- **Strict**: 5 requests per 60 seconds (for sensitive endpoints).

#### `AUTH_CONFIG`

- **Session Expiry**: 30 days.
- **Cookie Name**: `__Host-refresh_token`.

#### `MFA_CONFIG`

- **Issuer**: 'Axiom' (Default issuer name displayed in Authenticator apps).

### System Enums

Centralized enums to ensure type safety across Database and Application layers.

- **`UserRole`**: `admin`, `member`, `moderator`
- **`MfaStatus`**: `pending`, `active`
- **`MfaType`**: `totp`
- **`TokenScope`**: `access`, `mfa_pending`
- **`OutboxStatus`**: `PENDING`, `PROCESSED`
```

---

## File: docs\guides\04-mfa-integration.md

```markdown
# Multi-Factor Authentication (MFA) Engine

## 1. Overview

The Axiom MFA Engine provides a robust "Step-Up" authentication layer. By implementing the Time-based One-Time Password (TOTP) standard (RFC 6238), Axiom ensures compatibility with all industry-standard authenticator applications.

The system uses an **Intermediate Token Pattern**. Instead of granting full access immediately upon password verification, the system pauses the authentication lifecycle for MFA-enabled users, issuing a restricted "Pending" token.

## 2. Key Components

- **`MfaService`**: The cryptographic core responsible for generating secrets, validating 6-digit tokens, and managing backup code generation.
- **`MfaRepository`**: Manages the `mfa_factors` table (secrets).
- **`BackupCodeRepository`**: Manages the `backup_codes` table (hashed codes).
- **`mfa_pending` Token**: A restricted PASETO v4 token issued after a successful password check.
- **`AuthService`**: The orchestrator that detects active MFA factors during login.

## 3. Architecture & Data Flow

### Enrollment Flow (Setup & Activation)

1. **Initiation**: User requests `POST /v1/mfa/setup`. `MfaService` generates a secret.
2. **Staging**: Secret saved to `mfa_factors` (status: `pending`). QR code returned.
3. **Proof of Possession**: User submits code to `POST /v1/mfa/activate`.
4. **Finalization**:
   - `MfaService` validates code.
   - Factor status updated to `active`.
   - 10 backup codes are generated, hashed, and stored via `BackupCodeRepository`.
   - Plaintext backup codes returned to user once.

### Authentication Flow (The Step-Up)

1. **Primary Check**: `AuthService` verifies password.
2. **Interruption**: If MFA active, return `mfaRequired: true` and `mfaToken`.
3. **Secondary Check**: User submits code + `mfaToken` to `POST /v1/auth/mfa/verify`.
4. **Resolution**: `AuthService` validates token scope and calls `MfaService` to verify TOTP or Backup Code. On success, issues session.

## 4. Implementation Details

- **Pattern**: **Intermediate Token Pattern**.
- **Algorithm**: **TOTP (RFC 6238)** using SHA-1, 6 digits, 30s period.
- **Drift**: ±30 seconds (window of 1).
- **Backup Codes**: Stored as **Argon2id hashes**. "Check-and-Burn" logic ensures single use via `used_at` timestamp.

## 5. Security Considerations

- **Token Scoping**: The `mfaToken` has `scope: 'mfa_pending'`. It cannot be used for standard API access.
- **Backup Code Security**: Codes are never stored in plaintext. If the DB is compromised, the backup codes remain secure.
```

---

## File: docs\guides\05-theming-customization.md

```markdown
# Universal Login UI (SSR Renderer)

## 1. Overview

The Universal Login UI is Axiom's Edge-native rendering engine designed to serve human-facing authentication pages with zero latency. By utilizing Server-Side Rendering (SSR) directly within Cloudflare Workers, it bypasses the "loading spinner" phase common in client-side applications.

This component provides a centralized, ultra-secure boundary for sensitive credential entry while allowing for dynamic, multi-tenant white-labeling. It ensures that every tenant's login experience is branded and performant, regardless of the user's device or network conditions.

## 2. Key Components

- **`BaseLayout`**: The master JSX template that provides the standard HTML5 document shell, metadata, and the injection point for dynamic CSS variables.
- **`loadTenantTheme` Middleware**: A specialized interceptor that resolves the `tenantId`, fetches branding metadata (colors, logos) from the repository, and populates the request context.
- **`LoginPage` / `RegisterPage`**: Functional JSX components that define the structure of the authentication forms using standard HTML `<form>` elements.
- **`uiRouter`**: A dedicated Hono router instance that applies specialized security headers (CSP) and manages the routing for all human-facing GET requests.

## 3. Architecture & Data Flow

1. **Input**: A user navigates to `/login` or `/register`. The request carries a Tenant identifier (provided via the `X-Tenant-Id` header or resolved via custom domain).
2. **Process**:
   - The `loadTenantTheme` middleware executes, querying the `TenantRepository` for branding configuration.
   - The `uiRouter` identifies the requested page and invokes the corresponding JSX component.
   - The component wraps its content in the `BaseLayout`, which injects the theme data into a `:root` CSS block.
3. **Storage**: Branding configuration (Primary Color, Logo URL, Company Name) is persisted in the `tenants` table in PostgreSQL and cached in Redis for high-speed Edge access.
4. **Output**: A fully formed `text/html` document is streamed to the browser, allowing for near-instant "Time to Interactive."

## 4. Implementation Details

- **Pattern**: **Server-Side Rendering (SSR)** at the Edge; **Progressive Enhancement** via standard HTML `<form>` POST actions.
- **Theming Strategy**: Dynamic injection of **CSS Custom Properties (Variables)**. This allows a single CSS architecture to support infinite tenant variations without generating unique stylesheets.
- **Library**: **Hono JSX** for declarative UI construction; **Hono Secure Headers** for granular security policy enforcement.
- **Testing**: **Visual Snapshot Testing** via Vitest to ensure HTML structural integrity across refactors.

## 5. Security Considerations

- **Threat Model**:
  - **Clickjacking**: An attacker attempting to embed the Axiom login page in an invisible iframe to capture keystrokes.
  - **Cross-Site Scripting (XSS)**: Malicious scripts injected via tenant-controlled branding data (e.g., a "Company Name" containing a `<script>` tag).
- **Mitigation**:
  - **Content Security Policy (CSP)**: We enforce `frame-ancestors: 'none'` to block all framing attempts and `script-src: 'self'` to prevent external script execution.
  - **Automatic Escaping**: Hono's JSX engine automatically escapes all dynamic strings, ensuring that tenant-provided data is always treated as plain text, never as executable code.
  - **Secure Cookies**: All session-related cookies issued after form submission utilize the `__Host-` prefix, `HttpOnly`, and `SameSite=Lax` attributes.
```

---

## File: docs\guides\06-rbac-reference.md

```markdown
# Guide: Role-Based Access Control (RBAC)

## 1. Default System Roles

Axiom provides three built-in roles for every organization. These roles are identified by the `isSystem: true` flag in the database.

| Role       | Description                                                                |
| :--------- | :------------------------------------------------------------------------- |
| **Owner**  | Full control over the organization, including billing and deletion.        |
| **Admin**  | Can manage members, settings, and integrations, but cannot delete the org. |
| **Member** | Standard access to organization resources and data.                        |

## 2. Permission Keys

Permissions are granular strings used by the `requirePermission` middleware.

### Organization Management

- `org:delete`: Permanently remove the organization.
- `org:update`: Change organization name, slug, or branding.
- `org:read`: View organization metadata.

### Member Management

- `member:invite`: Generate and send invitation tokens.
- `member:remove`: Revoke a user's membership.
- `member:update`: Change a member's role.
- `member:read`: View the list of members and their roles.

## 3. Usage in Code

### Protecting Edge Routes

Use the `requirePermission` middleware in your Hono routers. Ensure it is placed **after** `requireAuth`.

```typescript
// Example: Only Admins/Owners can invite members
router.post('/invites', requirePermission('member:invite'), (c) => { ... });
```

### Checking Permissions in the UI

The React SDK provides a `useOrganization()` hook that exposes the `permissions` array from the token:

```tsx
const { permissions } = useOrganization();
const canDelete = permissions.includes('org:delete');
```
```

---

## File: docs\guides\07-billing-integration.md

```markdown
# Billing Integration & Plan Management

## 1. Overview

Axiom uses Stripe for subscription management. We follow a "Local Cache" pattern where Stripe's state is synchronized to our `tenants` table via webhooks to allow for zero-latency entitlement checks.

## 2. The Plan Mapping Logic

The system relies on the `plans` table to map Stripe products to internal feature limits.

- **`stripe_price_id`**: This must exactly match the API ID found in the Stripe Dashboard (e.g., `price_H5vVESU6jVvL`).
- **`limits`**: A JSONB object defining the "powers" granted by this plan.
  - `maxUsers`: Integer.
  - `maxOrgs`: Integer.

## 3. Adding a New Plan

To add a new commercial tier to Axiom:

1. Create the Product and Price in the [Stripe Dashboard](https://dashboard.stripe.com).
2. Copy the **Price ID**.
3. Execute an `INSERT` statement into the `plans` table (see SQL template below).

## 4. Webhook Synchronization

Our Edge worker listens for events at `/v1/webhooks/stripe`.

| Event                           | Action                                                                             |
| :------------------------------ | :--------------------------------------------------------------------------------- |
| `checkout.session.completed`    | Links the `stripe_customer_id` to our `tenant_id` using the `client_reference_id`. |
| `customer.subscription.updated` | Updates the `subscription_status` and `current_period_end`.                        |
| `customer.subscription.deleted` | Reverts the tenant to the default "Free" limits.                                   |

## 5. Security Note

The Webhook endpoint is public. Signature verification is enforced using the `STRIPE_WEBHOOK_SECRET`. If signatures fail, the system returns a `400 Bad Request` and logs a `STRIPE_INVALID_SIGNATURE` error.
```

---

## File: docs\guides\08-audit-log-service.md

```markdown
# Audit Log Service (ClickHouse)

## 1. Overview

The Audit Log Service is Project Axiom's high-velocity historical data engine. Unlike our primary PostgreSQL database, which manages current application state, this service is designed to ingest, store, and query millions of immutable event records with sub-second latency.

By utilizing **ClickHouse**, a columnar OLAP (Online Analytical Processing) database, we ensure that analytical queries (e.g., "Count all logins for Tenant A in the last 90 days") do not impact the performance of our transactional systems.

## 2. Key Components

- **Audit Worker (`apps/audit-worker`)**: A standalone Node.js service that consumes events from Redis Streams.
- **Batch Processor**: A memory-resident buffer that aggregates individual events into large batches (1,000 rows or 5 seconds) to optimize ClickHouse write performance.
- **ClickHouse Service**: The infrastructure layer managing binary connections and the `MergeTree` storage engine.

## 3. Architecture & Data Flow

1. **Input**: Services (Edge or Control Plane) emit events to the `stream:auth:events` Redis Stream.
2. **Process**: The Audit Worker's `StreamConsumer` pulls events and normalizes them into a flat `AuditLogEntry` structure.
3. **Storage**: The `BatchProcessor` holds entries in memory. When a threshold is met, it performs a bulk `INSERT` into the `audit_logs` table using the `JSONEachRow` format.
4. **Output**: The Control Plane queries ClickHouse directly for dashboard visualizations and compliance exports.

## 4. Implementation Details

- **Storage Engine**: `MergeTree()`. This engine supports real-time data insertion and background data part merging.
- **Partitioning**: `PARTITION BY toYYYYMM(timestamp)`. Data is physically grouped by month, allowing for instant deletion of old data (TTL).
- **Indexing**: `ORDER BY (tenant_id, timestamp, event)`. This primary key is optimized for the most common access pattern: filtering by tenant and time range.
- **Batching Strategy**:
  - `MAX_BATCH_SIZE`: 1,000 records.
  - `FLUSH_INTERVAL`: 5,000ms.
  - This prevents "Too many parts" errors in ClickHouse by reducing the frequency of disk commits.

## 5. Security Considerations

- **Immutability**: Audit logs are append-only. The worker does not implement `UPDATE` or `DELETE` logic for individual rows.
- **Data Isolation**: While ClickHouse stores data globally, every query **MUST** include a `tenant_id` filter to maintain multi-tenant boundaries.
- **PII Handling**: Sensitive data in the `metadata` JSON string should be encrypted or redacted at the source before being emitted to the Redis Stream.
```

---

## File: docs\guides\09-webhook-integration.md

```markdown
# Guide: Webhook Integration

Axiom uses webhooks to notify your application when events happen in your project.

## 1. The Webhook Request

Axiom delivers webhooks as `POST` requests with a `application/json` body. Every request includes a security header: `X-Axiom-Signature`.

## 2. Verifying Signatures

To ensure that a webhook was actually sent by Axiom and not a malicious actor, you must verify the signature.

### The Signature Format

The `X-Axiom-Signature` header contains a timestamp and a signature:
`t=1710946800,v1=6a2f...`

- `t` is the Unix timestamp of the request.
- `v1` is the HMAC-SHA256 signature.

### Verification Steps

1. Extract the timestamp (`t`) and signature (`v1`) from the header.
2. Create a string by concatenating the timestamp, a period `.`, and the raw JSON request body.
   - Example: `1710946800.{"event":"USER.REGISTERED",...}`
3. Compute an HMAC with the SHA-256 hash function using your Webhook Secret as the key.
4. Compare your computed HMAC with the `v1` value using a **timing-safe comparison** function.

### Implementation Example (Node.js/Express)

```javascript
const crypto = require('crypto');

function verifyWebhook(rawBody, signatureHeader, secret) {
  const parts = Object.fromEntries(signatureHeader.split(',').map((p) => p.split('=')));

  const timestamp = parts.t;
  const receivedSig = parts.v1;

  const signingString = `${timestamp}.${rawBody}`;
  const expectedSig = crypto.createHmac('sha256', secret).update(signingString).digest('hex');

  return crypto.timingSafeEqual(Buffer.from(receivedSig), Buffer.from(expectedSig));
}
```

## 3. Best Practices

- **Respond Quickly**: Your endpoint should return a `2xx` status code immediately. Perform heavy processing in a background job on your own server.
- **Check Timestamps**: Reject requests with a timestamp older than 5 minutes to prevent replay attacks.
- **Idempotency**: Webhooks may be delivered more than once. Use the `id` field in the payload to ensure you don't process the same event twice.
```

---

## File: docs\reference\audit-events.md

```markdown
# Audit Event Dictionary

This document defines the standard events captured by the Audit Log Service. All events are derived from the `AxiomEvent` enum in `@axiom/config`.

## Tenant Events

| Event Name                | Description                             | Metadata Keys             |
| :------------------------ | :-------------------------------------- | :------------------------ |
| `TENANT.CREATED`          | A new workspace was initialized.        | `slug`, `ownerId`         |
| `TENANT.BRANDING_UPDATED` | UI customization settings were changed. | `primaryColor`, `logoUrl` |

## Authentication Events

| Event Name           | Description                        | Metadata Keys               |
| :------------------- | :--------------------------------- | :-------------------------- |
| `USER.REGISTERED`    | A new user account was created.    | `email`, `provider`         |
| `USER.LOGIN_SUCCESS` | A user successfully authenticated. | `ip`, `userAgent`, `method` |
| `USER.MFA_ENABLED`   | A user activated TOTP protection.  | `factorId`                  |

## Organization Events

| Event Name             | Description                        | Metadata Keys     |
| :--------------------- | :--------------------------------- | :---------------- |
| `ORGANIZATION.CREATED` | A new B2B organization was formed. | `orgId`, `slug`   |
| `ORG_INVITE.CREATED`   | An invitation was sent to a user.  | `email`, `roleId` |

## Security Alerts

| Event Name       | Description                                          | Metadata Keys         |
| :--------------- | :--------------------------------------------------- | :-------------------- |
| `SECURITY.ALERT` | Suspicious activity detected (e.g., Session Hijack). | `reason`, `ipAddress` |
```

---

## File: docs\testing\01-testing-strategy.md

```markdown
# Testing Strategy & Quality Assurance

## 1. Overview

Axiom uses **Vitest** for testing. Our strategy emphasizes **Integration Testing** over granular Unit Testing for business logic, ensuring that the entire flow (DB -> Service -> Redis) works as expected.

## 2. Key Components

- **Test Runner**: Vitest (configured for threaded parallelism).
- **Database**: `testcontainers` (Postgres) or local Docker instance.
- **Helpers**: `TestContext`, `assertApiResponse`, `getTestBindings`.

## 3. The `TestContext` Helper

Located in `packages/core/src/testing/test-context.ts`.

This class initializes the entire backend stack for isolation:

1.  Initializes DB connection pool and `UnitOfWork`.
2.  Initializes Redis with a **random prefix**.
3.  Instantiates `AuthService`, `MfaService`, `TokenService`, etc.

**Usage:**

```typescript
import { TestContext } from '@axiom/core';

describe('Auth Flow', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await TestContext.create();
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should register a user', async () => {
    const user = await ctx.authService.register({ ... });
    expect(user.tenantId).toBe(ctx.tenantId);
  });
});
```

## 4. Testing Layers

### Core Logic Tests (`packages/core`)

- **Focus**: Business rules, Database interactions, Cryptography.
- **Example**: `auth.service.test.ts` verifies race conditions and MFA logic.

### Edge App Tests (`apps/auth-edge`)

- **Focus**: HTTP Contract, Middleware, Routing, Headers.
- **Helpers**:
  - `getTestBindings()`: Provides typesafe env vars.
  - `assertApiResponse(res, 'MESSAGE_KEY')`: Validates status code and error codes against `@axiom/utils`.

## 5. Implementation Details

Tests use path aliases defined in `tsconfig.json`:

- `@/*` -> `./src/*`
- `@axiom/core` -> `packages/core/src/index.ts`
- `@axiom/utils/testing` -> `packages/utils/src/testing.ts` (Contains `assertApiResponse`, `getAuthHeaders`, `extractRefreshCookie`).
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
    "typescript": "^5.9.3"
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
    "rootDir": "src"
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## File: packages\config\src\index.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: Enums */

export enum KeyStatus {
  ACTIVE = 'active',
  STANDBY = 'standby',
  RETIRED = 'retired',
}

export enum KeyAlgorithm {
  EdDSA = 'EdDSA',
}

export enum UserRole {
  ADMIN = 'admin',
  MEMBER = 'member',
  MODERATOR = 'moderator',
}

export enum MfaStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
}

export enum MfaType {
  TOTP = 'totp',
}

export enum TokenScope {
  ACCESS = 'access',
  MFA_PENDING = 'mfa_pending',
}

export enum OutboxStatus {
  PENDING = 'PENDING',
  PROCESSED = 'PROCESSED',
}

export enum Permission {
  ORG_DELETE = 'org:delete',
  ORG_UPDATE = 'org:update',
  ORG_READ = 'org:read',

  MEMBER_INVITE = 'member:invite',
  MEMBER_REMOVE = 'member:remove',
  MEMBER_UPDATE = 'member:update',
  MEMBER_READ = 'member:read',
}
export enum SubscriptionStatus {
  TRIALING = 'trialing',
  ACTIVE = 'active',
  PAST_DUE = 'past_due',
  CANCELED = 'canceled',
  UNPAID = 'unpaid',
}

export enum AxiomEvent {
  // Tenant Events
  TENANT_CREATED = 'TENANT.CREATED',
  TENANT_BRANDING_UPDATED = 'TENANT.BRANDING_UPDATED',

  // Organization Events
  ORGANIZATION_CREATED = 'ORGANIZATION.CREATED',
  ORG_INVITE_CREATED = 'ORG_INVITE.CREATED',

  // User/Auth Events
  USER_REGISTERED = 'USER.REGISTERED',
  USER_LOGIN_SUCCESS = 'USER.LOGIN_SUCCESS',
  USER_MFA_ENABLED = 'USER.MFA_ENABLED',

  // Security Events
  SECURITY_ALERT = 'SECURITY.ALERT',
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

export const SESSION_CONFIG = {
  REFRESH_TOKEN: {
    EXPIRY_DAYS: 30,
    BYTES: 32,
  },
  COOKIE: {
    NAME: 'axiom_refresh',
    MAX_AGE_SECONDS: 2592000,
  },
} as const;

export const AUTH_CONFIG = {
  COOKIE_NAME: '__Host-refresh_token',
  OAUTH_STATE_COOKIE: 'ax_oauth_state',
  OAUTH_CALLBACK_PATH: '/v1/auth/callback',
  SESSION_EXPIRY_SECONDS: 30 * 24 * 60 * 60,
};

export const MFA_CONFIG = {
  ISSUER: 'Axiom',
};

export const OAUTH_CONFIG = {
  GOOGLE: {
    AUTH_URL: 'https://accounts.google.com/o/oauth2/v2/auth',
    TOKEN_URL: 'https://oauth2.googleapis.com/token',
    USER_INFO_URL: 'https://www.googleapis.com/oauth2/v3/userinfo',
    SCOPES: ['openid', 'email', 'profile'],
  },
  GITHUB: {
    AUTH_URL: 'https://github.com/login/oauth/authorize',
    TOKEN_URL: 'https://github.com/login/oauth/access_token',
    USER_URL: 'https://api.github.com/user',
    EMAILS_URL: 'https://api.github.com/user/emails',
    SCOPES: ['read:user', 'user:email'],
  },
} as const;

export const AUDIT_CONFIG = {
  BATCH: {
    MAX_SIZE: 1000,
    FLUSH_INTERVAL_MS: 5000,
    MAX_RETRY_BUFFER_SIZE: 5000,
  },
} as const;

export const STREAM_CONFIG = {
  AUTH_EVENTS: {
    KEY: 'stream:auth:events',
    GROUPS: {
      AUDIT: 'audit-service-group',
      WEBHOOKS: 'webhook-service-group',
    },
  },
} as const;

export const WEBHOOK_CONFIG = {
  MAX_ATTEMPTS: 5,
  INITIAL_BACKOFF_MS: 1000,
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
    "@axiom/config": "workspace:*",
    "@axiom/database": "workspace:*",
    "@axiom/utils": "workspace:*",
    "@upstash/redis": "^1.37.0",
    "hash-wasm": "^4.12.0",
    "ioredis": "^5.10.0",
    "jose": "^6.2.1",
    "otpauth": "^9.5.0",
    "paseto": "^3.1.4",
    "qrcode": "^1.5.4"
  },
  "devDependencies": {
    "@types/qrcode": "^1.5.6"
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
    "rootDir": "src"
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
export * from './infrastructure/billing/stripe.service.ts';
export * from './infrastructure/email/email-provider.interface.ts';
export * from './infrastructure/email/providers/console-email.provider.ts';
export * from './infrastructure/email/providers/resend-email.provider.ts';
export * from './infrastructure/redis/adapters/ioredis.adapter';
export * from './infrastructure/redis/adapters/upstash.adapter';
export * from './infrastructure/redis/decorators/cache.decorator';
export * from './infrastructure/redis/messaging/stream.consumer';
export * from './infrastructure/redis/messaging/stream.producer';
export * from './infrastructure/redis/services/rate-limit.service';
export * from './infrastructure/redis/services/redis.service';
export * from './infrastructure/redis/utils/keys';
export * from './security/mfa.service';
export * from './security/oauth/provider.factory';
export * from './security/oauth-state.service';
export * from './security/password.service';
export * from './services/auth.service';
export * from './services/entitlement.service.ts';
export * from './services/outbox-sweeper.service';
export * from './services/session.service.ts';
export * from './testing';
export * from './testing/test-context';
```

---

## File: packages\core\src\testing.ts

```typescript
import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { IoRedisAdapter } from './infrastructure/redis/adapters/ioredis.adapter';
import { RedisService } from './infrastructure/redis/services/redis.service';

export const createTestRedis = () => {
  const client = new Redis(env.REDIS_URL);
  const adapter = new IoRedisAdapter(client);
  const prefix = `test-${crypto.randomUUID()}`;
  return new RedisService(adapter, prefix);
};
```

---

## File: packages\core\src\crypto\crypto.test.ts

```typescript
import { KeyStatus, UserRole } from '@axiom/config';
import { eq, schema } from '@axiom/database';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CacheKeys } from '../infrastructure/redis/utils/keys';
import { TestContext } from '../testing/test-context';

describe('Crypto testing', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await TestContext.create();
    vi.useRealTimers();
  });

  afterEach(async () => {
    vi.useRealTimers();
    await ctx.teardown();
  });

  it('should skip rotation if another instance holds the lock', async () => {
    const lockKey = CacheKeys.kms.rotationLock();
    await ctx.redis.set(lockKey, 'locked', 30);

    const result = await ctx.keyService.rotateKeys();

    expect(result).toBe(false);
    await ctx.redis.del(lockKey);
  });

  it('should allow token reuse within validity window', async () => {
    await ctx.keyService.generateKey(KeyStatus.ACTIVE);
    const payload = {
      sub: 'user_123',
      email: 'user@test.com',
      role: UserRole.MEMBER,
      tid: 'tenant_1',
    };
    const token = await ctx.tokenService.signAccessToken(payload);

    const firstVerify = await ctx.tokenService.verifyToken(token);
    const secondVerify = await ctx.tokenService.verifyToken(token);

    expect(firstVerify.sub).toBe(payload.sub);
    expect(secondVerify.sub).toBe(payload.sub);
  });

  it('should reject expired tokens', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);

    await ctx.keyService.generateKey(KeyStatus.ACTIVE);
    const token = await ctx.tokenService.signAccessToken(
      { sub: 'user_123', email: 'user@test.com', role: UserRole.MEMBER, tid: 'tenant_1' },
      { expiresIn: '1s' },
    );

    vi.setSystemTime(new Date(startTime.getTime() + 120000));

    await expect(ctx.tokenService.verifyToken(token)).rejects.toThrow();
  });

  it('The Happy Path (Sign & Verify)', async () => {
    const payload = {
      sub: 'user_123',
      email: 'admin@test.com',
      role: UserRole.ADMIN,
      tid: 'tenant_1',
    };
    await ctx.keyService.generateKey(KeyStatus.ACTIVE);
    const token = await ctx.tokenService.signAccessToken(payload);
    expect(token).toBeDefined();
    const verified = await ctx.tokenService.verifyToken(token);
    expect(verified.sub).toBe(payload.sub);
  });

  it('The Rotation Survival (The Critical Test)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);

    await ctx.keyService.generateKey(KeyStatus.ACTIVE);

    const aliceToken = await ctx.tokenService.signAccessToken(
      { sub: 'alice', email: 'alice@test.com', role: UserRole.MEMBER, tid: 'tenant_1' },
      { expiresIn: '60d' },
    );

    vi.setSystemTime(new Date(startTime.getTime() + 40 * 24 * 60 * 60 * 1000));
    await ctx.keyService.rotateKeys();

    const verified = await ctx.tokenService.verifyToken(aliceToken);
    expect(verified.sub).toBe('alice');
  });

  it('The Retirement (Security Enforcement)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);

    const keyA = await ctx.keyService.generateKey(KeyStatus.ACTIVE);

    const aliceToken = await ctx.tokenService.signAccessToken(
      { sub: 'alice', email: 'alice@test.com', role: UserRole.MEMBER, tid: 'tenant_1' },
      { expiresIn: '100d' },
      keyA.kid,
    );

    const parts = aliceToken.split('.');
    const footerRaw = Buffer.from(parts[3], 'base64url').toString();
    const { kid } = JSON.parse(footerRaw);

    vi.setSystemTime(new Date(startTime.getTime() + 40 * 24 * 60 * 60 * 1000));

    const keyB = await ctx.keyService.rotateKeys(keyA.kid);

    if (!keyB || typeof keyB === 'boolean') {
      throw new Error('KeyB is not generated');
    }

    const verified = await ctx.tokenService.verifyToken(aliceToken);
    expect(verified.sub).toBe('alice');

    vi.setSystemTime(new Date(startTime.getTime() + 80 * 24 * 60 * 60 * 1000));

    const keyC = await ctx.keyService.rotateKeys(keyB.kid);

    if (!keyC || typeof keyC === 'boolean') {
      throw new Error('keyC is not generated');
    }

    await ctx.db.delete(schema.keys).where(eq(schema.keys.id, kid));

    await ctx.redis.del(CacheKeys.kms.publicKey(kid));
    await ctx.redis.del(CacheKeys.kms.jwks());
    await ctx.redis.del(CacheKeys.kms.activePrivateKey());

    await expect(ctx.tokenService.verifyToken(aliceToken)).rejects.toThrow();
  });
});
```

---

## File: packages\core\src\crypto\key.service.test.ts

```typescript
import { KeyStatus, UserRole } from '@axiom/config';
import {
  connect,
  type DatabaseInstance,
  eq,
  KeyRepository,
  schema,
  UnitOfWork,
} from '@axiom/database';
import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { IoRedisAdapter } from '../infrastructure/redis/adapters/ioredis.adapter';
import { RedisService } from '../infrastructure/redis/services/redis.service';
import { CacheKeys } from '../infrastructure/redis/utils/keys';
import { KeyService } from './key.service';
import { TokenService } from './token.service';

describe('Crypto testing', async () => {
  const filePrefix = crypto.randomUUID();
  const db: DatabaseInstance = connect(env.DATABASE_URL);
  const unitOfWork = new UnitOfWork(filePrefix, db);
  const keyRepository = new KeyRepository(db, unitOfWork);
  const redisClient = new Redis(env.REDIS_URL);
  const adapter = new IoRedisAdapter(redisClient);
  const redisService = new RedisService(adapter, filePrefix);
  const keyService = new KeyService(keyRepository, redisService);
  const tokenService = new TokenService(keyService);

  beforeEach(async () => {
    vi.useRealTimers();
  });

  afterAll(async () => {
    await redisClient.quit();
  });

  it('should skip rotation if another instance holds the lock', async () => {
    const lockKey = CacheKeys.kms.rotationLock();
    await redisService.set(lockKey, 'locked', 30);
    const result = await keyService.rotateKeys();
    expect(result).toBe(false);
    await redisService.del(lockKey);
  });

  it('The Happy Path (Sign & Verify)', async () => {
    const payload = {
      sub: 'user_123',
      email: 'admin@test.com',
      role: UserRole.ADMIN,
      tid: 'tenant_1',
    };
    await keyService.generateKey(KeyStatus.ACTIVE);
    const token = await tokenService.signAccessToken(payload);
    expect(token).toBeDefined();
    const verified = await tokenService.verifyToken(token);
    expect(verified.sub).toBe(payload.sub);
  });

  it('The Rotation Survival (The Critical Test)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);
    await keyService.generateKey(KeyStatus.ACTIVE);
    const aliceToken = await tokenService.signAccessToken(
      { sub: 'alice', email: 'alice@test.com', role: UserRole.MEMBER, tid: 'tenant_1' },
      { expiresIn: '60d' },
    );
    vi.advanceTimersByTime(40 * 24 * 60 * 60 * 1000);
    await keyService.rotateKeys();
    const verified = await tokenService.verifyToken(aliceToken);
    expect(verified.sub).toBe('alice');
    vi.useRealTimers();
  });

  it('The Retirement (Security Enforcement)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);
    const keyA = await keyService.generateKey(KeyStatus.ACTIVE);
    const aliceToken = await tokenService.signAccessToken(
      { sub: 'alice', email: 'alice@test.com', role: UserRole.MEMBER, tid: 'tenant_1' },
      { expiresIn: '100d' },
      keyA.kid,
    );
    const parts = aliceToken.split('.');
    const footerRaw = Buffer.from(parts[3], 'base64url').toString();
    const { kid } = JSON.parse(footerRaw);
    vi.advanceTimersByTime(40 * 24 * 60 * 60 * 1000);
    const keyB = await keyService.rotateKeys(keyA.kid);
    if (!keyB || typeof keyB === 'boolean') throw new Error('KeyB is not generated');
    const verified = await tokenService.verifyToken(aliceToken);
    expect(verified.sub).toBe('alice');
    vi.advanceTimersByTime(40 * 24 * 60 * 60 * 1000);
    const keyC = await keyService.rotateKeys(keyB.kid);
    if (!keyC || typeof keyC === 'boolean') throw new Error('keyC is not generated');

    await db.delete(schema.keys).where(eq(schema.keys.id, kid));

    await redisService.del(CacheKeys.kms.publicKey(kid));
    await redisService.del(CacheKeys.kms.jwks());
    await redisService.del(CacheKeys.kms.activePrivateKey());
    await expect(tokenService.verifyToken(aliceToken)).rejects.toThrow();
    vi.useRealTimers();
  });
});
```

---

## File: packages\core\src\crypto\key.service.ts

```typescript
import { createPrivateKey, createPublicKey, type KeyObject } from 'node:crypto';
import { KeyAlgorithm, KeyStatus, KMS_CONFIG } from '@axiom/config';
import type { KeyRepository, UnitOfWork } from '@axiom/database';
import { BaseError, logger } from '@axiom/utils';
import { exportJWK, generateKeyPair, type JWK } from 'jose';
import type { RedisService } from '../infrastructure/redis/services/redis.service';
import { CacheKeys } from '../infrastructure/redis/utils/keys';

type JwkCompat = JWK & { [key: string]: unknown };

type RotatableRepository = KeyRepository & { unitOfWork: UnitOfWork };

export class KeyService {
  constructor(
    private readonly repo: KeyRepository,
    private readonly redis: RedisService,
  ) {}

  async generateKey(
    status: 'active' | 'standby' | 'retired' = KeyStatus.ACTIVE,
  ): Promise<{ kid: string }> {
    const { privateKey, publicKey } = await generateKeyPair(KeyAlgorithm.EdDSA, {
      extractable: true,
    });
    const kid = crypto.randomUUID();

    const privateJwk = await exportJWK(privateKey);
    const publicJwk = await exportJWK(publicKey);

    privateJwk.kid = kid;
    publicJwk.kid = kid;

    return await this.repo.create({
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
      logger.error({ err: error }, 'Redis Cache Fetch Failed');
    }

    if (cached) {
      const parsed = JSON.parse(cached) as JWK;
      return {
        key: createPrivateKey({ key: parsed as JwkCompat, format: 'jwk' }),
        kid: parsed.kid as string,
      };
    }

    const record = kid ? await this.repo.findById(kid) : await this.repo.findActiveKey();

    if (!record) {
      throw new BaseError(`KeyService: No key found (${kid || 'active'})`);
    }

    try {
      await this.redis.set(cacheKey, record.privateKey, KMS_CONFIG.CACHE_TTL.PRIVATE_KEY);
    } catch (err) {
      logger.warn({ err }, 'Failed to update private key cache');
    }

    const jwk = JSON.parse(record.privateKey) as JWK;

    return {
      key: createPrivateKey({ key: jwk as JwkCompat, format: 'jwk' }),
      kid: record.id,
    };
  }

  async getPublicKey(kid: string): Promise<KeyObject> {
    const cacheKey = CacheKeys.kms.publicKey(kid);

    const cached = await this.redis.get(cacheKey);

    if (cached) {
      return createPublicKey({
        key: JSON.parse(cached) as JwkCompat,
        format: 'jwk',
      });
    }

    const record = await this.repo.findById(kid);
    if (!record) throw new BaseError('Public key not found');

    try {
      await this.redis.set(cacheKey, record.publicKey, KMS_CONFIG.CACHE_TTL.PUBLIC_KEY);
    } catch (err) {
      logger.warn({ err }, 'Failed to update public key cache');
    }

    return createPublicKey({
      key: JSON.parse(record.publicKey) as JwkCompat,
      format: 'jwk',
    });
  }

  async getJwks() {
    const cacheKey = CacheKeys.kms.jwks();
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const publicKeys = await this.repo.findAllPublicKeys();
    const jwks = { keys: publicKeys.map((pk) => JSON.parse(pk)) };

    try {
      await this.redis.set(cacheKey, JSON.stringify(jwks), KMS_CONFIG.CACHE_TTL.JWKS);
    } catch (err) {
      logger.warn({ err }, 'Failed to update JWKS cache');
    }

    return jwks;
  }

  async rotateKeys(recordKey?: string): Promise<{ kid: string } | undefined | boolean> {
    const lockKey = CacheKeys.kms.rotationLock();

    const acquired = await this.redis.setnx(lockKey, 'locked', 30);

    if (!acquired) {
      logger.debug('[KeyService] Rotation lock held by another instance. Skipping.');
      return false;
    }

    try {
      const activeKey = await this.repo.findActiveKey(recordKey);

      if (!activeKey) {
        await this.generateKey(KeyStatus.ACTIVE);
        return;
      }

      const createdAt = new Date(activeKey.createdAt).getTime();
      const diffDays = (Date.now() - createdAt) / (1000 * 60 * 60 * 24);

      if (diffDays < KMS_CONFIG.ROTATION_INTERVAL_DAYS) {
        return false;
      }

      logger.info('[KeyService] Rotating active signing key...');

      const { privateKey, publicKey } = await generateKeyPair(KeyAlgorithm.EdDSA, {
        extractable: true,
      });

      const kid = crypto.randomUUID();
      const privateJwk = await exportJWK(privateKey);
      const publicJwk = await exportJWK(publicKey);

      privateJwk.kid = kid;
      publicJwk.kid = kid;

      const rotatableRepo = this.repo as RotatableRepository;

      const newKey = await rotatableRepo.rotateKey(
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

      await Promise.allSettled([
        this.redis.del(CacheKeys.kms.activePrivateKey()),
        this.redis.del(CacheKeys.kms.jwks()),
      ]);

      return { kid: newKey.id };
    } catch (err) {
      logger.error({ err }, '[KeyService] Critical failure during key rotation');
      throw err;
    } finally {
      await this.redis
        .del(lockKey)
        .catch((err) => logger.error({ err }, '[KeyService] Failed to release rotation lock'));
    }
  }
}
```

---

## File: packages\core\src\crypto\token.service.ts

```typescript
import { type Permission, TokenScope, type UserRole } from '@axiom/config';
import { BaseError } from '@axiom/utils';
import { base64url } from 'jose';
import { V4 } from 'paseto';
import type { KeyService } from './key.service';

export type UserPayload = {
  sub: string;
  email: string;
  role: UserRole;
  tid: string;
  scope: TokenScope;
  orgId?: string;
  orgRole?: string;
  orgPermissions?: Permission[];
  [key: string]: unknown;
};

export class TokenService {
  issuer = 'axiom-auth';
  audience = 'axiom-apps';

  constructor(private readonly keyService: KeyService) {}

  async signAccessToken(
    payload: Omit<UserPayload, 'scope'>,
    options?: { expiresIn?: string },
    _kid?: string,
  ): Promise<string> {
    const { key, kid } = await this.keyService.getPrivateKey(_kid);

    const token = await V4.sign(
      {
        ...payload,
        scope: TokenScope.ACCESS,
      },
      key as never,
      {
        expiresIn: options?.expiresIn ?? '15m',
        issuer: this.issuer,
        audience: this.audience,
        footer: { kid },
      },
    );

    return token;
  }

  async verifyToken(token: string): Promise<UserPayload> {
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

    const payload = (await V4.verify(token, publicKey as never, {
      issuer: this.issuer,
      audience: this.audience,
      clockTolerance: '1m',
    })) as UserPayload;

    return payload;
  }

  async signMfaPendingToken(userId: string, tenantId: string): Promise<string> {
    const { key, kid } = await this.keyService.getPrivateKey();

    return await V4.sign(
      {
        sub: userId,
        tid: tenantId,
        scope: TokenScope.MFA_PENDING,
      },
      key as never,
      {
        expiresIn: '5m',
        issuer: this.issuer,
        audience: this.audience,
        footer: { kid },
      },
    );
  }
}
```

---

## File: packages\core\src\infrastructure\billing\stripe.service.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: required */
import { timingSafeEqual } from 'node:crypto';
import { ApiError } from '@axiom/utils';

interface StripePortalSession {
  id: string;
  object: 'billing_portal.session';
  url: string;
  customer: string;
  return_url: string;
}

export class StripeService {
  private safeEqual(a: string, b: string): boolean {
    const ba = Buffer.from(a);
    const bb = Buffer.from(b);
    return ba.length === bb.length && timingSafeEqual(ba, bb);
  }
  private encode(s: string) {
    return new TextEncoder().encode(s);
  }

  async verifyWebhookSignature(
    rawBody: string,
    signatureHeader: string,
    webhookSecret: string,
  ): Promise<boolean> {
    const parts = Object.fromEntries(
      signatureHeader.split(',').map((p) => p.trim().split('=') as [string, string]),
    );

    const { t: timestamp, v1: hash } = parts;
    if (!timestamp || !hash) throw new ApiError('SYSTEM.STRIPE_INVALID_SIGNATURE');

    const key = await crypto.subtle.importKey(
      'raw',
      this.encode(webhookSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const signature = await crypto.subtle.sign('HMAC', key, this.encode(`${timestamp}.${rawBody}`));

    const hexSignature = Array.from(new Uint8Array(signature))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    return this.safeEqual(hash, hexSignature);
  }

  async createPortalSession(
    stripeCustomerId: string,
    returnUrl: string,
    stripeSecretKey: string,
  ): Promise<string> {
    const res = await fetch('https://api.stripe.com/v1/billing_portal/sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Bearer ${stripeSecretKey}`,
      },
      body: new URLSearchParams({ customer: stripeCustomerId, return_url: returnUrl }),
    });

    if (!res.ok) throw new ApiError('SYSTEM.STRIPE_PORTAL_SESSION_FAILED');

    const data = (await res.json()) as StripePortalSession;

    return data.url;
  }
}
```

---

## File: packages\core\src\infrastructure\email\email-provider.interface.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: Types */
export type SendEmailOptions = {
  to: string;
  subject: string;
  html: string;
  text: string;
  from: string;
};

export interface IEmailProvider {
  send(options: SendEmailOptions): Promise<void>;
}
```

---

## File: packages\core\src\infrastructure\email\providers\console-email.provider.ts

```typescript
import { logger } from '@axiom/utils';
import type { IEmailProvider, SendEmailOptions } from '../email-provider.interface';

export class ConsoleEmailProvider implements IEmailProvider {
  async send(options: SendEmailOptions): Promise<void> {
    logger.info(`[DEBUG: EMAIL SENT TO ${options.to} About ${options.subject}]`);
  }
}
```

---

## File: packages\core\src\infrastructure\email\providers\resend-email.provider.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: <explanation>lib req */
import { ApiError } from '@axiom/utils';
import type { IEmailProvider, SendEmailOptions } from '../email-provider.interface';

export class ResendEmailProvider implements IEmailProvider {
  constructor(
    private readonly apiKey: string,
    private readonly defaultFrom: string,
  ) {}

  async send(options: SendEmailOptions): Promise<void> {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        from: options.from ? options.from : this.defaultFrom,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      }),
    });

    if (!res.ok) throw new ApiError('SYSTEM.INTERNAL_ERROR');
  }
}
```

---

## File: packages\core\src\infrastructure\redis\adapters\ioredis.adapter.ts

```typescript
/** biome-ignore-all lint/suspicious/noExplicitAny: It's ok to use in here Any Keyword */
import type Redis from 'ioredis';
import type { AxiomRedisAdapter } from '../services/redis.service';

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

  async setnx(key: string, value: string, ttl: number): Promise<boolean> {
    const result = await this.client.set(key, value, 'EX', ttl, 'NX');
    return result === 'OK';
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

  async setnx(key: string, value: string, ttl: number): Promise<boolean> {
    const result = await this.client.set(key, value, {
      ex: ttl,
      nx: true,
    });
    return result === 'OK';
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
import type { RedisService } from '../services/redis.service';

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
import type { RedisService } from '../services/redis.service';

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
        await this.ack(messageId);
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
import type { RedisService } from '../services/redis.service';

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

## File: packages\core\src\infrastructure\redis\services\rate-limit.service.test.ts

```typescript
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TestContext } from '../../../testing/test-context';
import { RateLimitService } from './rate-limit.service';

describe('RateLimitService Granular Logic', () => {
  let ctx: TestContext;
  let service: RateLimitService;

  beforeEach(async () => {
    ctx = await TestContext.create();
    service = new RateLimitService(ctx.redis);
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should allow requests within the limit', async () => {
    const key = `test-limit-${crypto.randomUUID()}`;
    const limit = 5;
    const windowMs = 60000;

    for (let i = 0; i < limit; i++) {
      const result = await service.checkLimit(key, limit, windowMs);
      expect(result).toBe(true);
    }
  });

  it('should block requests exceeding the limit', async () => {
    const key = `test-limit-${crypto.randomUUID()}`;
    const limit = 2;
    const windowMs = 60000;

    await service.checkLimit(key, limit, windowMs);
    await service.checkLimit(key, limit, windowMs);

    const blocked = await service.checkLimit(key, limit, windowMs);
    expect(blocked).toBe(false);
  });

  it('should slide the window and allow new requests after expiry', async () => {
    const key = `test-limit-${crypto.randomUUID()}`;
    const limit = 1;
    const windowMs = 500;

    expect(await service.checkLimit(key, limit, windowMs)).toBe(true);
    expect(await service.checkLimit(key, limit, windowMs)).toBe(false);

    await new Promise((resolve) => setTimeout(resolve, 600));

    expect(await service.checkLimit(key, limit, windowMs)).toBe(true);
  });

  it('should isolate limits between different keys', async () => {
    const keyA = 'user-1';
    const keyB = 'user-2';
    const limit = 1;
    const windowMs = 60000;

    expect(await service.checkLimit(keyA, limit, windowMs)).toBe(true);
    expect(await service.checkLimit(keyB, limit, windowMs)).toBe(true);

    expect(await service.checkLimit(keyA, limit, windowMs)).toBe(false);
    expect(await service.checkLimit(keyB, limit, windowMs)).toBe(false);
  });

  it('should handle high-concurrency bursts atomically', async () => {
    const key = `test-limit-${crypto.randomUUID()}`;
    const limit = 10;
    const windowMs = 60000;

    const requests = Array.from({ length: 50 }, () => service.checkLimit(key, limit, windowMs));

    const results = await Promise.all(requests);
    const allowed = results.filter((r) => r === true).length;
    const blocked = results.filter((r) => r === false).length;

    expect(allowed).toBe(limit);
    expect(blocked).toBe(40);
  });
});
```

---

## File: packages\core\src\infrastructure\redis\services\rate-limit.service.ts

```typescript
import { randomUUID } from 'node:crypto';
import type { RedisService } from '../services/redis.service';
import { SLIDING_WINDOW_LUA } from '../utils/scripts';

export class RateLimitService {
  constructor(private readonly redisService: RedisService) {}

  async checkLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
    const result = await this.redisService.eval(
      SLIDING_WINDOW_LUA,
      [key],
      [limit.toString(), windowMs.toString(), Date.now().toString(), randomUUID()],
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
  setnx(key: string, value: string, ttl: number): Promise<boolean>;
  quit(): Promise<void>;
}

export class RedisService {
  private readonly prefix?: string;

  constructor(
    private readonly adapter: AxiomRedisAdapter,
    prefix?: string,
  ) {
    this.prefix = prefix;
    if (typeof logger?.debug === 'function') {
      logger.debug(`[Redis] Service initialized via adapter. Prefix: ${this.prefix || 'none'}`);
    }
  }

  private getKey(key: string) {
    return this.prefix ? `${this.prefix}:${key}` : key;
  }

  async get(key: string) {
    return this.adapter.get(this.getKey(key));
  }

  async set(key: string, value: string, ttl?: number) {
    return this.adapter.set(this.getKey(key), value, ttl);
  }

  async setnx(key: string, value: string, ttl: number): Promise<boolean> {
    return this.adapter.setnx(this.getKey(key), value, ttl);
  }

  async del(key: string) {
    return this.adapter.del(this.getKey(key));
  }

  async eval(script: string, keys: string[], args: (string | number)[]) {
    const prefixedKeys = keys.map((k) => this.getKey(k));
    return this.adapter.eval(script, prefixedKeys, args);
  }

  async xadd(key: string, id: string, fields: Record<string, string>) {
    return this.adapter.xadd(this.getKey(key), id, fields);
  }

  async xreadgroup(group: string, consumer: string, key: string, id: string) {
    return this.adapter.xreadgroup(group, consumer, this.getKey(key), id);
  }

  async xack(key: string, group: string, id: string) {
    return this.adapter.xack(this.getKey(key), group, id);
  }

  async xgroupCreate(key: string, group: string) {
    return this.adapter.xgroupCreate(this.getKey(key), group);
  }

  async xlen(key: string) {
    return this.adapter.xlen(this.getKey(key));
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
    rotationLock: () => 'kms:rotation:lock',
  },
  auth: {
    session: (sessionId: string) => {
      return `auth:session:${sessionId}`;
    },
  },
  rateLimit: {
    ip: (ip: string) => {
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

  if count >= limit then
    return 0
  end

  redis.call('ZADD', key, now, memberId)
  redis.call('PEXPIRE', key, windowMs + 1000)
  return 1
`;
```

---

## File: packages\core\src\infrastructure\redis\__tests__\cache.test.ts

```typescript
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TestContext } from '../../../testing/test-context';
import { Cacheable } from '../decorators/cache.decorator';
import type { RedisService } from '../services/redis.service';

let ctx: TestContext;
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

describe('Redis Cache Testing', () => {
  beforeAll(async () => {
    ctx = await TestContext.create();
  });

  afterAll(async () => {
    await ctx.teardown();
  });

  it('Test Cache Stampede Prevention', async () => {
    const service = new TestService(ctx.redis);

    const promises = Array.from({ length: 10 }, () => service.getData('123'));
    const results = await Promise.all(promises);
    expect(results).toEqual(Array(10).fill('data-for-id-123'));
    expect(callCount).toEqual(1);
  });
});
```

---

## File: packages\core\src\infrastructure\redis\__tests__\stream-resilience.test.ts

```typescript
import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { IoRedisAdapter } from '../adapters/ioredis.adapter';
import { StreamConsumer } from '../messaging/stream.consumer';
import { RedisService } from '../services/redis.service';

describe('Stream Resilience', () => {
  let redisService: RedisService;
  beforeAll(async () => {
    redisService = new RedisService(new IoRedisAdapter(new Redis(env.REDIS_URL)));
  });

  afterAll(async () => {
    await redisService.quit();
  });

  it('should acknowledge and skip malformed JSON messages to prevent stream blockage', async () => {
    const streamKey = `test:stream:resilience:${crypto.randomUUID()}`;
    const groupName = 'test-resilience-group';
    await redisService.client.xadd(streamKey, '*', {
      name: 'MALFORMED_EVENT',
      data: 'this-is-not-json',
    });
    const handler = { handle: vi.fn() };
    const consumer = new StreamConsumer(redisService, streamKey, groupName, 'test-worker', handler);
    await consumer.init();
    await consumer.process();
    expect(handler.handle).not.toHaveBeenCalled();
    const pendingData = await redisService.client.eval(
      "return redis.call('XPENDING', KEYS[1], ARGV[1])",
      [streamKey],
      [groupName],
    );
    expect(pendingData[0]).toBe(0);
  });
});
```

---

## File: packages\core\src\infrastructure\redis\__tests__\stream.test.ts

```typescript
import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { IoRedisAdapter } from '../adapters/ioredis.adapter';
import { StreamConsumer } from '../messaging/stream.consumer';
import { StreamProducer } from '../messaging/stream.producer';
import { RedisService } from '../services/redis.service';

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

## File: packages\core\src\security\mfa.service.ts

```typescript
import crypto from 'node:crypto';
import { MFA_CONFIG, MfaStatus } from '@axiom/config';
import type { BackupCodeRepository, MfaRepository } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { Secret, TOTP } from 'otpauth';
import QrCode from 'qrcode';
import type { PasswordService } from './password.service';

export class MfaService {
  private readonly issuer = MFA_CONFIG.ISSUER;
  constructor(
    private readonly mfaRepository: MfaRepository,
    readonly backupCodeRepository: BackupCodeRepository,
    private readonly passwordService: PasswordService,
  ) {}

  async generateSecret(
    userEmail: string,
    userId: string,
  ): Promise<{ secret: string; uri: string; qrCode: string }> {
    const existing = await this.mfaRepository.findActiveByUserId(userId);
    if (existing) throw new ApiError('MFA.ALREADY_ENABLED');

    const totp = new TOTP({
      issuer: this.issuer,
      label: userEmail,
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: new Secret({ size: 20 }),
    });

    const secret = totp.secret.base32;
    const uri = totp.toString();
    const qrCode = await QrCode.toDataURL(uri);

    await this.mfaRepository.create({
      userId,
      secret,
      status: MfaStatus.PENDING,
    });

    return { secret, uri, qrCode };
  }

  verifyCode(code: string, secret: string): boolean {
    const totp = new TOTP({
      issuer: this.issuer,
      secret: Secret.fromBase32(secret),
    });

    const delta = totp.validate({ token: code, window: 1 });
    return delta !== null;
  }

  async activate(token: string, userId: string): Promise<string[]> {
    const factor = await this.mfaRepository.findPendingByUserId(userId);
    if (!factor) throw new ApiError('MFA.NO_PENDING_FACTOR');

    const isValid = this.verifyCode(token, factor.secret);
    if (!isValid) throw new ApiError('MFA.INVALID_CODE');

    await this.mfaRepository.activate(factor.id);

    const codes = this.generateBackupCodes();
    await Promise.all(
      codes.map(async (code) => {
        const hash = await this.passwordService.hash(code);
        await this.backupCodeRepository.create(hash, userId);
      }),
    );
    return codes;
  }

  generateBackupCodes(count: number = 10): string[] {
    const arr: string[] = [];
    for (let i = 0; i < count; i++) {
      arr.push(crypto.randomBytes(4).toString('hex'));
    }
    return arr;
  }
}
```

---

## File: packages\core\src\security\oauth-state.service.ts

```typescript
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { ApiError } from '@axiom/utils';
import { base64url } from 'jose';

export interface OauthStatePayload {
  tid: string;
  nonce: string;
  rd?: string;
}

export class OauthStateService {
  constructor(private readonly secret: string) {
    if (!secret) {
      throw new Error('OauthStateService: Secret is required for signing.');
    }
  }

  private sign(payload: string): string {
    return createHmac('sha256', this.secret).update(payload).digest('base64url');
  }

  public generateState(tenantId: string, redirectTo?: string): string {
    const payload: OauthStatePayload = {
      tid: tenantId,
      nonce: randomUUID(),
      rd: redirectTo,
    };

    const encodedPayload = base64url.encode(JSON.stringify(payload));

    const signature = this.sign(encodedPayload);

    return `${encodedPayload}.${signature}`;
  }

  public validateState(receivedState: string, cookieState: string): OauthStatePayload {
    if (!receivedState || !cookieState || receivedState !== cookieState) {
      throw new ApiError('SYSTEM.INVALID_REQUEST_BODY', 'CSRF detected: State mismatch.');
    }

    const parts = receivedState.split('.');
    if (parts.length !== 2) {
      throw new ApiError('AUTH.INVALID_SESSION', 'Malformed OAuth state.');
    }

    const [encodedPayload, signature] = parts;

    const expectedSignature = this.sign(encodedPayload);

    const isValid = timingSafeEqual(
      Buffer.from(signature, 'utf8'),
      Buffer.from(expectedSignature, 'utf8'),
    );

    if (!isValid) {
      throw new ApiError('AUTH.INVALID_SESSION', 'OAuth state signature verification failed.');
    }

    try {
      const decoded = new TextDecoder().decode(base64url.decode(encodedPayload));
      return JSON.parse(decoded) as OauthStatePayload;
    } catch (_error: unknown) {
      throw new ApiError('AUTH.INVALID_SESSION', 'Failed to parse OAuth state payload.');
    }
  }
}
```

---

## File: packages\core\src\security\password.service.test.ts

```typescript
import { describe, expect, it } from 'vitest';
import { PasswordService } from './password.service';

describe('ModuleName', () => {
  const service = new PasswordService('test-pepper-secret');

  it('should generate unique salts for the same PasswordService', async () => {
    const hash1 = await service.hash('password123');
    const hash2 = await service.hash('password123');

    expect(hash1).not.toBe(hash2);
  });

  it('should verify a correct password', async () => {
    const hash = await service.hash('password123');
    expect(await service.verify(hash, 'password123')).toBe(true);
  });

  it('should reject an incorrect password', async () => {
    const hash = await service.hash('password123');
    expect(await service.verify(hash, 'password12')).toBe(false);
  });

  it('should return false for malformed or corrupted hashes', async () => {
    expect(await service.verify('not-a-valid-argon-hash', 'some-password')).toBe(false);
  });

  it('should handle empty password strings', async () => {
    await expect(service.hash('')).rejects.toThrow('Password must be specified');
  });
});
```

---

## File: packages\core\src\security\password.service.ts

```typescript
/** biome-ignore-all lint/security/noSecrets: hardcoded dummy Argon2id hash used only for timing-safe verification */

import { argon2id, argon2Verify } from 'hash-wasm';

export class PasswordService {
  public readonly dummyHash: string =
    '$argon2id$v=19$m=65536,t=3,p=1$c29tZXNhbHQ$Rdesc8yvY6S99K/9Xp3zG5Y8Z4Wb9P8z';

  constructor(private readonly pepper: string) {}

  async hash(plainText: string): Promise<string> {
    return await argon2id({
      salt: crypto.getRandomValues(new Uint8Array(16)),
      password: plainText,
      parallelism: 1,
      iterations: 3,
      memorySize: 65536,
      hashLength: 32,
      outputType: 'encoded',
      secret: this.pepper,
    });
  }

  async verify(storedHash: string, plainText: string): Promise<boolean> {
    try {
      return await argon2Verify({
        hash: storedHash,
        password: plainText,
        secret: this.pepper,
      });
    } catch {
      return false;
    }
  }
}
```

---

## File: packages\core\src\security\oauth\github.provider.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: required By GitHub. */

import { OAUTH_CONFIG } from '@axiom/config';
import { ApiError } from '@axiom/utils';
import type { OauthProvider, OauthUser } from './provider.interface';

export class GitHubOAuthProvider implements OauthProvider {
  constructor(
    private readonly clientId: string,
    private readonly clientSecret: string,
    private readonly redirectUri: string,
  ) {}

  getAuthUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      state,
      scope: OAUTH_CONFIG.GITHUB.SCOPES.join(' '),
      allow_signup: 'true',
    });

    return `${OAUTH_CONFIG.GITHUB.AUTH_URL}?${params.toString()}`;
  }

  async exchangeCode(code: string): Promise<string> {
    try {
      const response = await fetch(OAUTH_CONFIG.GITHUB.TOKEN_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'User-Agent': 'Axiom-Auth-Edge',
        },
        body: JSON.stringify({
          client_id: this.clientId,
          client_secret: this.clientSecret,
          code,
          redirect_uri: this.redirectUri,
        }),
      });

      if (!response.ok) {
        throw new ApiError('SYSTEM.INTERNAL_ERROR', 'GitHub Token Exchange Failed');
      }

      const data = (await response.json()) as { access_token: string; error?: string };

      if (data.error || !data.access_token) {
        throw new ApiError('SYSTEM.INTERNAL_ERROR', `GitHub OAuth Error: ${data.error}`);
      }

      return data.access_token;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError('SYSTEM.INTERNAL_ERROR', err);
    }
  }

  async getUserProfile(accessToken: string): Promise<OauthUser> {
    try {
      const userResponse = await fetch(OAUTH_CONFIG.GITHUB.USER_URL, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'User-Agent': 'Axiom-Auth-Edge',
          Accept: 'application/json',
        },
      });

      if (!userResponse.ok) {
        throw new ApiError('SYSTEM.INTERNAL_ERROR', 'GitHub Profile Fetch Failed');
      }

      const userData = (await userResponse.json()) as { id: number; email: string | null };
      let email = userData.email;

      if (!email) {
        const emailResponse = await fetch(OAUTH_CONFIG.GITHUB.EMAILS_URL, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'User-Agent': 'Axiom-Auth-Edge',
            Accept: 'application/json',
          },
        });

        if (emailResponse.ok) {
          const emails = (await emailResponse.json()) as Array<{
            email: string;
            primary: boolean;
            verified: boolean;
          }>;

          const primaryEmail = emails.find((e) => e.primary && e.verified) || emails[0];
          email = primaryEmail?.email || null;
        }
      }

      if (!email) {
        throw new ApiError('AUTH.INVALID_CREDENTIALS', 'GitHub account must have a verified email');
      }

      return {
        id: userData.id.toString(),
        email: email.toLowerCase(),
      };
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError('SYSTEM.INTERNAL_ERROR', err);
    }
  }
}
```

---

## File: packages\core\src\security\oauth\google.provider.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: required By Google. */
import { OAUTH_CONFIG } from '@axiom/config';
import { ApiError } from '@axiom/utils';
import type { OauthProvider, OauthUser } from './provider.interface';

export class GoogleOAuthProvider implements OauthProvider {
  constructor(
    private readonly clientId: string,
    private readonly clientSecret: string,
    private readonly redirectUri: string,
  ) {}

  getAuthUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: OAUTH_CONFIG.GOOGLE.SCOPES.join(' '),
      state,
      prompt: 'select_account',
      access_type: 'online',
    });

    return `${OAUTH_CONFIG.GOOGLE.AUTH_URL}?${params.toString()}`;
  }

  async exchangeCode(code: string): Promise<string> {
    try {
      const response = await fetch(OAUTH_CONFIG.GOOGLE.TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: this.clientId,
          client_secret: this.clientSecret,
          redirect_uri: this.redirectUri,
          grant_type: 'authorization_code',
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new ApiError('SYSTEM.INTERNAL_ERROR', {
          context: 'Google Token Exchange',
          status: response.status,
          details: errorBody,
        });
      }

      const data = (await response.json()) as { access_token: string };

      if (!data.access_token) {
        throw new ApiError('SYSTEM.INTERNAL_ERROR', 'Google response missing access_token');
      }

      return data.access_token;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError('SYSTEM.INTERNAL_ERROR', err);
    }
  }
  async getUserProfile(accessToken: string): Promise<OauthUser> {
    try {
      const response = await fetch(OAUTH_CONFIG.GOOGLE.USER_INFO_URL, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!response.ok) {
        throw new ApiError(
          'SYSTEM.INTERNAL_ERROR',
          `Google Profile Fetch Failed: ${response.statusText}`,
        );
      }

      const data = (await response.json()) as {
        sub: string;
        email: string;
        email_verified?: boolean;
      };

      if (data.email_verified === false) {
        throw new ApiError('AUTH.INVALID_CREDENTIALS', 'Google email is not verified');
      }

      if (!data.sub || !data.email) {
        throw new ApiError('SYSTEM.INTERNAL_ERROR', 'Google returned an incomplete profile');
      }

      return {
        id: data.sub,
        email: data.email,
      };
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError('SYSTEM.INTERNAL_ERROR', err);
    }
  }
}
```

---

## File: packages\core\src\security\oauth\provider.factory.ts

```typescript
import { ApiError } from '@axiom/utils';
import { GitHubOAuthProvider } from './github.provider';
import { GoogleOAuthProvider } from './google.provider';
import type { OauthProvider } from './provider.interface';

export interface ProviderConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export const getOauthProvider = (name: string, config: ProviderConfig): OauthProvider => {
  const normalizedName = name.toLowerCase().trim();

  switch (normalizedName) {
    case 'google':
      return new GoogleOAuthProvider(config.clientId, config.clientSecret, config.redirectUri);
    case 'github':
      return new GitHubOAuthProvider(config.clientId, config.clientSecret, config.redirectUri);
    default:
      throw new ApiError('SYSTEM.INTERNAL_ERROR', `Unsupported OAuth provider: ${name}`);
  }
};
```

---

## File: packages\core\src\security\oauth\provider.interface.ts

```typescript
export interface OauthUser {
  id: string;
  email: string;
}

export interface OauthProvider {
  getAuthUrl(state: string): string;
  exchangeCode(code: string): Promise<string>;
  getUserProfile(accessToken: string): Promise<OauthUser>;
}
```

---

## File: packages\core\src\services\auth.service.test.ts

```typescript
/** biome-ignore-all lint/security/noSecrets: Testing */

import { insertTenant } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TestContext } from '../testing/test-context';

describe('AuthService Concurrency', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await TestContext.create();
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should handle concurrent registrations gracefully (Race Condition)', async () => {
    await insertTenant(ctx.db, { id: ctx.tenantId });

    const email = `race-${crypto.randomUUID()}@example.com`;
    const data = {
      email,
      password: 'Password123!',
      tenantId: ctx.tenantId,
      name: 'Race User',
    };

    const results = await Promise.allSettled([
      ctx.authService.register(data),
      ctx.authService.register(data),
    ]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected') as PromiseRejectedResult[];

    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);

    expect(rejected[0].reason).toBeInstanceOf(ApiError);
    expect(rejected[0].reason.code).toBe('USER_ALREADY_EXISTS');
  });
});
```

---

## File: packages\core\src\services\auth.service.ts

```typescript
import { AxiomEvent, MfaStatus, TokenScope } from '@axiom/config';
import { and, eq, schema, type TenantScope, type UnitOfWork } from '@axiom/database';
import { ApiError, generateFingerprint } from '@axiom/utils';
import type { TokenService } from '../crypto/token.service';
import type { MfaService } from '../security/mfa.service';
import type { PasswordService } from '../security/password.service';
import type { SessionService } from './session.service';

interface RegisterSchema {
  email: string;
  password: string;
  name?: string | undefined;
  tenantId: string;
}

interface LoginInput {
  email: string;
  password: string;
  tenantId: string;
  ip: string;
  userAgent: string;
}

export type SuccessfulLoginResult = {
  status: 'SUCCESS';
  user: schema.User;
  accessToken: string;
  refreshToken: string;
  session: schema.Session;
};

export type LoginResult =
  | SuccessfulLoginResult
  | {
      status: 'MFA_REQUIRED';
      mfaToken: string;
    };

const EMAIL_PROVIDER = 'email';

export class AuthService {
  constructor(
    private readonly unitOfWork: UnitOfWork,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
    private readonly sessionService: SessionService,
    private readonly mfaService: MfaService,
  ) {}

  async register(data: RegisterSchema): Promise<schema.User> {
    const email = data.email.toLowerCase().trim();

    return await this.unitOfWork.execute(async (scope: TenantScope) => {
      const existingUser = await scope.users.findByEmail(email);
      if (existingUser) throw new ApiError('AUTH.USER_ALREADY_EXISTS');

      const passwordHash = await this.passwordService.hash(data.password);
      const user = await scope.users.create({ email, name: data.name });

      await scope.users.createIdentity(user.id, EMAIL_PROVIDER, email, {
        passwordHash,
      });

      scope.queueEvent(AxiomEvent.USER_REGISTERED, {
        userId: user.id,
        email: user.email,
        tenantId: data.tenantId,
      });

      return user;
    });
  }

  async login(data: LoginInput): Promise<LoginResult> {
    const email = data.email.toLowerCase().trim();
    return this.unitOfWork.execute(async (scope: TenantScope) => {
      const user = await scope.users.findByEmail(email);
      const identityRecord = user?.identities.find(
        (id: { provider: string }) => id.provider === EMAIL_PROVIDER,
      );
      const hashToVerify = identityRecord?.passwordHash || this.passwordService.dummyHash;
      const isValid = await this.passwordService.verify(hashToVerify, data.password);

      if (!user || !identityRecord || !isValid) throw new ApiError('AUTH.INVALID_CREDENTIALS');

      const activeFactor = await scope.db.query.mfaFactors.findFirst({
        where: and(
          eq(schema.mfaFactors.userId, user.id),
          eq(schema.mfaFactors.status, MfaStatus.ACTIVE),
        ),
      });

      if (activeFactor) {
        const mfaToken = await this.tokenService.signMfaPendingToken(user.id, user.tenantId);
        return { status: 'MFA_REQUIRED', mfaToken };
      }

      await scope.users.updateIdentitySignIn(identityRecord.id);
      return this.finalizeAuthentication(user, data.ip, data.userAgent);
    });
  }

  async loginWithSocial(
    tenantId: string,
    provider: string,
    providerId: string,
    email: string,
    ip: string,
    userAgent: string,
  ): Promise<LoginResult> {
    const normalizedEmail = email.toLowerCase().trim();

    const user = await this.unitOfWork.execute(async (scope: TenantScope) => {
      const existingUser = await scope.users.findByEmail(normalizedEmail);

      if (existingUser) {
        const identityRecord = existingUser.identities.find(
          (id: { provider: string; providerId: string }) =>
            id.provider === provider && id.providerId === providerId,
        );

        if (identityRecord) {
          await scope.users.updateIdentitySignIn(identityRecord.id);
        } else {
          await scope.users.createIdentity(existingUser.id, provider, providerId, {});
        }
        return existingUser;
      }

      const newUser = await scope.users.create({
        email: normalizedEmail,
      });

      await scope.users.createIdentity(newUser.id, provider, providerId, {});

      scope.queueEvent(AxiomEvent.USER_REGISTERED, {
        userId: newUser.id,
        email: newUser.email,
        tenantId,
        provider,
      });

      return newUser;
    });

    return this.finalizeAuthentication(user, ip, userAgent);
  }

  async verifyMfaLogin(
    mfaToken: string,
    code: string,
    ip: string,
    userAgent: string,
  ): Promise<SuccessfulLoginResult> {
    const payload = await this.tokenService.verifyToken(mfaToken);

    if (payload.scope !== TokenScope.MFA_PENDING) {
      throw new ApiError('AUTH.INVALID_SESSION');
    }

    const userId = payload.sub;

    return this.unitOfWork.execute(async (scope: TenantScope) => {
      const user = await scope.db.query.users.findFirst({
        where: eq(schema.users.id, userId),
      });

      if (!user) {
        throw new ApiError('AUTH.INVALID_SESSION');
      }

      const isValid = await this.validateMfaChallenge(userId, code, scope);

      if (!isValid) {
        throw new ApiError('MFA.VERIFICATION_FAILED');
      }

      return this.finalizeAuthentication(user, ip, userAgent) as Promise<SuccessfulLoginResult>;
    });
  }

  private async validateMfaChallenge(
    userId: string,
    code: string,
    scope: TenantScope,
  ): Promise<boolean> {
    const activeFactor = await scope.db.query.mfaFactors.findFirst({
      where: and(
        eq(schema.mfaFactors.userId, userId),
        eq(schema.mfaFactors.status, MfaStatus.ACTIVE),
      ),
    });

    if (activeFactor) {
      const isValidTotp = this.mfaService.verifyCode(code, activeFactor.secret);
      if (isValidTotp) return true;
    }

    const unusedCodes = await scope.backupCodes.findUnused(userId);

    for (const backupCode of unusedCodes) {
      const isMatch = await this.passwordService.verify(backupCode.codeHash, code);
      if (isMatch) {
        await scope.backupCodes.markUsed(backupCode.id);
        return true;
      }
    }
    return false;
  }

  private async finalizeAuthentication(
    user: schema.User,
    ip: string,
    userAgent: string,
  ): Promise<LoginResult> {
    const session = await this.sessionService.createSession(
      user.id,
      userAgent,
      ip,
      generateFingerprint(ip, userAgent),
    );
    const accessToken = await this.tokenService.signAccessToken({
      sub: user.id,
      tid: user.tenantId,
      email: user.email,
      role: user.role,
    });
    return {
      status: 'SUCCESS',
      user,
      accessToken,
      refreshToken: session.refreshToken,
      session: session.session,
    };
  }

  async refreshSession(refreshToken: string, ip: string, userAgent: string) {
    const session = await this.sessionService.validateSession(refreshToken);
    if (!session || !session.user) throw new ApiError('AUTH.INVALID_SESSION');

    const currentFingerprint = generateFingerprint(ip, userAgent);
    if (session.deviceFingerprint !== currentFingerprint) {
      await this.sessionService.revokeSession(session.id);
      throw new ApiError('AUTH.SESSION_HIJACKED');
    }

    await this.sessionService.revokeSession(session.id);
    const newSession = await this.sessionService.createSession(
      session.userId,
      userAgent,
      ip,
      currentFingerprint,
    );

    const accessToken = await this.tokenService.signAccessToken({
      sub: session.user.id,
      tid: session.user.tenantId,
      email: session.user.email,
      role: session.user.role,
    });

    return {
      accessToken,
      session: newSession.session,
      refreshToken: newSession.refreshToken,
    };
  }

  async logout(refreshToken: string) {
    const session = await this.sessionService.validateSession(refreshToken);
    if (session) await this.sessionService.revokeSession(session.id);
  }

  async switchOrganization(userId: string, targetOrgId: string): Promise<string> {
    return await this.unitOfWork.execute(async (scope) => {
      const membership = await scope.db.query.organizationMembers.findFirst({
        where: and(
          eq(schema.organizationMembers.userId, userId),
          eq(schema.organizationMembers.organizationId, targetOrgId),
        ),
        with: {
          role: true,
        },
      });

      if (!membership || !membership.role) {
        throw new ApiError('AUTH.INVALID_SESSION');
      }

      const permissions = await scope.organizations.getMemberPermissions(targetOrgId, userId);

      const user = await scope.users.findById(userId);

      if (!user) {
        throw new ApiError('AUTH.USER_NOT_FOUND');
      }

      const accessToken = await this.tokenService.signAccessToken({
        sub: user.id,
        tid: user.tenantId,
        email: user.email,
        role: user.role,
        orgId: targetOrgId,
        orgRole: membership.role.name,
        orgPermissions: permissions,
      });

      return accessToken;
    });
  }
}
```

---

## File: packages\core\src\services\entitlement.service.ts

```typescript
import { eq, schema, sql, type TenantScope, type UnitOfWork } from '@axiom/database';
import { ApiError } from '@axiom/utils';

export class EntitlementService {
  // biome-ignore lint/style/useNamingConvention: Default limits
  private readonly FREE_TIER_LIMITS = {
    maxUsers: 5,
    maxOrgs: 3,
  };

  constructor(private readonly unitOfWork: UnitOfWork) {}

  private async getPlanLimits(scope: TenantScope, tenantId: string) {
    const tenant = await scope.db.query.tenants.findFirst({
      where: eq(schema.tenants.id, tenantId),
      with: {
        plan: true,
      },
    });

    if (!tenant) throw new ApiError('TENANT.NOT_FOUND');

    if (!tenant.planId) {
      return this.FREE_TIER_LIMITS;
    }

    return tenant.plan?.limits ?? this.FREE_TIER_LIMITS;
  }

  async canAddUser(tenantId: string): Promise<boolean> {
    return this.unitOfWork.execute(async (scope) => {
      const limits = await this.getPlanLimits(scope, tenantId);

      const [result] = await scope.db
        .select({ count: sql<number>`count(*)` })
        .from(schema.users)
        .where(eq(schema.users.tenantId, tenantId));

      const currentCount = Number(result?.count ?? 0);

      return currentCount + 1 <= limits.maxUsers;
    });
  }

  async canCreateOrganization(tenantId: string): Promise<boolean> {
    return this.unitOfWork.execute(async (scope) => {
      const limits = await this.getPlanLimits(scope, tenantId);

      const [result] = await scope.db
        .select({ count: sql<number>`count(*)` })
        .from(schema.organizations)
        .where(eq(schema.organizations.tenantId, tenantId));

      const currentCount = Number(result?.count ?? 0);

      return currentCount + 1 <= limits.maxOrgs;
    });
  }
}
```

---

## File: packages\core\src\services\outbox-sweeper.service.ts

```typescript
import type { OutboxRepository } from '@axiom/database';
import { redisConstants } from '../constants';
import type { StreamProducer } from '../infrastructure/redis/messaging/stream.producer';

export class OutboxSweeperService {
  constructor(
    private readonly repo: OutboxRepository,
    private readonly producer: StreamProducer,
  ) {}

  async sweep(limit = 100) {
    const events = await this.repo.findStalePending(limit);
    if (events.length === 0) return;

    for (const event of events) {
      try {
        await this.producer.publish(
          redisConstants.stream.authEvents,
          event.eventName,
          event.payload as object,
        );
        await this.repo.markProcessed([event.id]);
      } catch {
        //
      }
    }
  }
}
```

---

## File: packages\core\src\services\session.service.ts

```typescript
import crypto from 'node:crypto';
import { AUTH_CONFIG } from '@axiom/config';
import { eq, schema, type UnitOfWork } from '@axiom/database';

export type SessionType = schema.Session & {
  user: schema.User;
};

export class SessionService {
  constructor(private readonly unitOfWork: UnitOfWork) {}
  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  async createSession(
    userId: string,
    userAgent: string | null,
    ip: string | null,
    deviceFingerprint?: string,
  ): Promise<{ session: SessionType; refreshToken: string }> {
    const refreshToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + AUTH_CONFIG.SESSION_EXPIRY_SECONDS * 1000);

    return await this.unitOfWork.execute(async (scope) => {
      const [createdSession] = await scope.db
        .insert(schema.sessions)
        .values({
          tokenHash,
          userAgent,
          ipAddress: ip,
          expiresAt,
          userId,
          deviceFingerprint: deviceFingerprint
            ? deviceFingerprint
            : this.hashToken(userAgent && ip ? userAgent + ip : userId),
        })
        .returning();

      const session = await scope.db.query.sessions.findFirst({
        where: eq(schema.sessions.id, createdSession.id),
        with: {
          user: true,
        },
      });

      if (!session) {
        throw new Error('Failed to create session');
      }

      return { session: session as SessionType, refreshToken };
    });
  }

  async validateSession(refreshToken: string): Promise<null | SessionType> {
    const hashedToken = this.hashToken(refreshToken);

    return await this.unitOfWork.execute(async (scope) => {
      const session = await scope.db.query.sessions.findFirst({
        where: eq(schema.sessions.tokenHash, hashedToken),
        with: {
          user: true,
        },
      });

      if (!session) return null;

      if (session.expiresAt < new Date()) {
        await scope.db.delete(schema.sessions).where(eq(schema.sessions.id, session.id));
        return null;
      }

      await scope.db
        .update(schema.sessions)
        .set({ lastActiveAt: new Date() })
        .where(eq(schema.sessions.id, session.id));

      return session as SessionType;
    });
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.unitOfWork.execute(async (scope) => {
      await scope.db.delete(schema.sessions).where(eq(schema.sessions.id, sessionId));
    });
  }
}
```

---

## File: packages\core\src\services\__tests__\session.service.spec.ts

```typescript
import { eq, getFakeIp, getFakeUserAgent, insertTenant, insertUser, schema } from '@axiom/database';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TestContext } from '@/testing/test-context';

describe('Session Service Unit Testing', async () => {
  let ctx: TestContext;
  let tenant: schema.Tenant;
  let user: schema.User;

  beforeEach(async () => {
    ctx = await TestContext.create();
    tenant = await insertTenant(ctx.db);
    user = await insertUser(ctx.db, tenant.id);
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should return a raw token and save the hashed version', async () => {
    const ip = getFakeIp();
    const token = await ctx.sessionService.createSession(user.id, getFakeUserAgent(), ip);

    const sessions = (
      await ctx.db
        .select()
        .from(schema.sessions)
        .where(eq(schema.sessions.id, token.session.id))
        .limit(1)
        .execute()
    )[0];

    expect(token.refreshToken).toBeDefined();
    expect(token.session.id).toBeDefined();
    expect(token.session.id).toBe(sessions.id);
    expect(sessions.ipAddress).toBe(ip);
  });

  it('should return the session if the token is valid and not expired.', async () => {
    const ip = getFakeIp();
    const token = await ctx.sessionService.createSession(user.id, getFakeUserAgent(), ip);

    const isValid = await ctx.sessionService.validateSession(token.refreshToken);
    if (!isValid) throw new Error('Token Is not Valid');

    expect(token.refreshToken).toBeDefined();
    expect(token.session.id).toBeDefined();
    expect(isValid).toBeDefined();
    expect(token.session.id).toBe(isValid.id);
  });
});
```

---

## File: packages\core\src\testing\test-context.ts

```typescript
import {
  BackupCodeRepository,
  connect,
  type DatabaseInstance,
  KeyRepository,
  MfaRepository,
  UnitOfWork,
} from '@axiom/database';
import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { KeyService } from '../crypto/key.service';
import { TokenService } from '../crypto/token.service';
import { IoRedisAdapter } from '../infrastructure/redis/adapters/ioredis.adapter';
import { RedisService } from '../infrastructure/redis/services/redis.service';
import { MfaService } from '../security/mfa.service';
import { PasswordService } from '../security/password.service';
import { AuthService } from '../services/auth.service';
import { SessionService } from '../services/session.service';

export class TestContext {
  public db: DatabaseInstance;
  public redis: RedisService;
  public authService: AuthService;
  public keyService: KeyService;
  public tokenService: TokenService;
  public passwordService: PasswordService;
  public uow: UnitOfWork;
  public sessionService: SessionService;
  public readonly tenantId: string;
  public readonly redisPrefix: string;
  private redisClient: Redis;
  public mfaService: MfaService;

  private constructor(tenantId: string, pepper: string) {
    this.tenantId = tenantId;
    this.redisPrefix = `test-${crypto.randomUUID()}`;
    this.db = connect(env.DATABASE_URL);
    this.redisClient = new Redis(env.REDIS_URL);
    this.redis = new RedisService(new IoRedisAdapter(this.redisClient), this.redisPrefix);

    this.uow = new UnitOfWork(this.tenantId, this.db);
    this.sessionService = new SessionService(this.uow);
    const keyRepo = new KeyRepository(this.db, this.uow);
    this.keyService = new KeyService(keyRepo, this.redis);
    this.tokenService = new TokenService(this.keyService);
    this.passwordService = new PasswordService(pepper);
    this.mfaService = new MfaService(
      new MfaRepository(this.db),
      new BackupCodeRepository(this.db),
      this.passwordService,
    );
    this.authService = new AuthService(
      this.uow,
      this.passwordService,
      this.tokenService,
      this.sessionService,
      this.mfaService,
    );
  }

  static async create(tenantId = crypto.randomUUID(), pepper = 'test-pepper-secret-value-123456') {
    return new TestContext(tenantId, pepper);
  }

  async teardown() {
    await Promise.allSettled([this.redisClient.quit()]);
  }
}
```

---

## File: packages\database\drizzle.config.ts

```typescript
import { env } from '@axiom/utils/env';
import { loadEnv } from '@axiom/utils/env-loader';
import { defineConfig } from 'drizzle-kit';

loadEnv();

const databaseUrl = env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set in your environment variables.');
}

export default defineConfig({
  schema: './src/schema/index.ts',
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
    "@axiom/config": "workspace:*",
    "@axiom/utils": "workspace:*",
    "drizzle-orm": "^0.45.1",
    "postgres": "^3.4.8"
  },
  "devDependencies": {
    "drizzle-kit": "^0.31.9",
    "typescript": "^5.9.3"
  }
}
```

---

## File: packages\database\seed-plans.sql

```sql
-- 1. Insert the "Pro" Plan
INSERT INTO plans (id, name, stripe_price_id, limits, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'Pro Plan',
  'price_YOUR_STRIPE_PRO_ID', -- Replace with actual ID from Stripe
  '{"maxUsers": 50, "maxOrgs": 10}'::jsonb,
  NOW(),
  NOW()
);

-- 2. Insert the "Enterprise" Plan
INSERT INTO plans (id, name, stripe_price_id, limits, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'Enterprise Plan',
  'price_YOUR_STRIPE_ENT_ID', -- Replace with actual ID from Stripe
  '{"maxUsers": 1000, "maxOrgs": 100}'::jsonb,
  NOW(),
  NOW()
);
```

---

## File: packages\database\tsconfig.json

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "baseUrl": ".",
    "rootDir": "src"
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## File: packages\database\drizzle\0000_whole_nehzno.sql

```sql
CREATE TYPE "public"."mfa_status" AS ENUM('pending', 'active');--> statement-breakpoint
CREATE TYPE "public"."mfa_type" AS ENUM('totp');--> statement-breakpoint
CREATE TYPE "public"."outbox_status" AS ENUM('PENDING', 'PROCESSED');--> statement-breakpoint
CREATE TYPE "public"."user_roles" AS ENUM('admin', 'member', 'moderator');--> statement-breakpoint
CREATE TYPE "public"."subscription_status" AS ENUM('trialing', 'active', 'past_due', 'canceled', 'unpaid');--> statement-breakpoint
CREATE TABLE "backup_codes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"code_hash" text NOT NULL,
	"used_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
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
CREATE TABLE "keys" (
	"id" text PRIMARY KEY NOT NULL,
	"public_key" text NOT NULL,
	"private_key" text NOT NULL,
	"algorithm" text DEFAULT 'EdDSA' NOT NULL,
	"status" varchar(20) DEFAULT 'active' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "mfa_factors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"secret" text NOT NULL,
	"type" "mfa_type" DEFAULT 'totp' NOT NULL,
	"status" "mfa_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"device_fingerprint" text NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"last_active_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organization_invitations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"organizations_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"invited_by_id" uuid NOT NULL,
	"email" text NOT NULL,
	"token" text NOT NULL,
	"expires_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organization_members" (
	"organizationId_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"logoUrl" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "permissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "permissions_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "role_permissions" (
	"role_id" uuid NOT NULL,
	"permission_id" uuid NOT NULL,
	CONSTRAINT "role_permissions_role_id_permission_id_pk" PRIMARY KEY("role_id","permission_id")
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"isSystem" boolean DEFAULT false,
	"role" "user_roles" DEFAULT 'member' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "outbox" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"event_name" text NOT NULL,
	"payload" jsonb NOT NULL,
	"status" "outbox_status" DEFAULT 'PENDING' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"processed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "api_keys" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"name" text NOT NULL,
	"keyHash" text NOT NULL,
	"keyPreview" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"last_used_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "plans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"stripe_price_id" text NOT NULL,
	"limits" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "plans_stripe_price_id_unique" UNIQUE("stripe_price_id")
);
--> statement-breakpoint
CREATE TABLE "tenant_oauth_configs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"provider" varchar(50) NOT NULL,
	"client_id" text NOT NULL,
	"client_secret" text NOT NULL,
	"is_enabled" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tenants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"theme" jsonb,
	"stripe_customer_id" text,
	"subscription_status" "subscription_status",
	"plan_id" uuid,
	"current_period_end" timestamp,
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
	"role" "user_roles" DEFAULT 'member' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "backup_codes" ADD CONSTRAINT "backup_codes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "identities" ADD CONSTRAINT "identities_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mfa_factors" ADD CONSTRAINT "mfa_factors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_invitations" ADD CONSTRAINT "organization_invitations_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_invitations" ADD CONSTRAINT "organization_invitations_organizations_id_organizations_id_fk" FOREIGN KEY ("organizations_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_invitations" ADD CONSTRAINT "organization_invitations_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_invitations" ADD CONSTRAINT "organization_invitations_invited_by_id_users_id_fk" FOREIGN KEY ("invited_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_members" ADD CONSTRAINT "organization_members_organizationId_id_organizations_id_fk" FOREIGN KEY ("organizationId_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_members" ADD CONSTRAINT "organization_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_members" ADD CONSTRAINT "organization_members_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_permissions_id_fk" FOREIGN KEY ("permission_id") REFERENCES "public"."permissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roles" ADD CONSTRAINT "roles_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "outbox" ADD CONSTRAINT "outbox_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "api_keys" ADD CONSTRAINT "api_keys_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_oauth_configs" ADD CONSTRAINT "tenant_oauth_configs_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenants" ADD CONSTRAINT "tenants_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "backup_codes_code_hash_idx" ON "backup_codes" USING btree ("code_hash");--> statement-breakpoint
CREATE INDEX "backup_codes_user_id_idx" ON "backup_codes" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "identities_user_provider_idx" ON "identities" USING btree ("user_id","provider");--> statement-breakpoint
CREATE UNIQUE INDEX "mfa_factors_user_type_idx" ON "mfa_factors" USING btree ("user_id","type");--> statement-breakpoint
CREATE UNIQUE INDEX "sessions_token_hash_idx" ON "sessions" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "organization_invitations_token_idx" ON "organization_invitations" USING btree ("token");--> statement-breakpoint
CREATE INDEX "organization_members_organization_id_idx" ON "organization_members" USING btree ("organizationId_id");--> statement-breakpoint
CREATE INDEX "organization_members_user_id_idx" ON "organization_members" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "organizations_tenant_id_idx" ON "organizations" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "organizations_slug_idx" ON "organizations" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "roles_tenant_id_idx" ON "roles" USING btree ("tenant_id");--> statement-breakpoint
CREATE UNIQUE INDEX "api_keys_key_hash_idx" ON "api_keys" USING btree ("keyHash");--> statement-breakpoint
CREATE INDEX "api_keys_tenant_id_idx" ON "api_keys" USING btree ("tenant_id");--> statement-breakpoint
CREATE UNIQUE INDEX "tenant_provider_idx" ON "tenant_oauth_configs" USING btree ("tenant_id","provider");--> statement-breakpoint
CREATE UNIQUE INDEX "users_tenant_email_idx" ON "users" USING btree ("tenant_id","email");
```

---

## File: packages\database\drizzle\0001_polite_black_knight.sql

```sql
CREATE TABLE "tenant_webhooks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"url" text NOT NULL,
	"eventSubscriptions" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tenant_webhooks" ADD CONSTRAINT "tenant_webhooks_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;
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
      "when": 1773901603521,
      "tag": "0000_whole_nehzno",
      "breakpoints": true
    },
    {
      "idx": 1,
      "version": "7",
      "when": 1773994633853,
      "tag": "0001_polite_black_knight",
      "breakpoints": true
    }
  ]
}
```

---

## File: packages\database\drizzle\meta\0000_snapshot.json

```json
{
  "id": "f01166dd-438c-453d-9eaa-61f12cd8737c",
  "prevId": "00000000-0000-0000-0000-000000000000",
  "version": "7",
  "dialect": "postgresql",
  "tables": {
    "public.backup_codes": {
      "name": "backup_codes",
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
        "code_hash": {
          "name": "code_hash",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "used_at": {
          "name": "used_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {
        "backup_codes_code_hash_idx": {
          "name": "backup_codes_code_hash_idx",
          "columns": [
            {
              "expression": "code_hash",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": true,
          "concurrently": false,
          "method": "btree",
          "with": {}
        },
        "backup_codes_user_id_idx": {
          "name": "backup_codes_user_id_idx",
          "columns": [
            {
              "expression": "user_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "backup_codes_user_id_users_id_fk": {
          "name": "backup_codes_user_id_users_id_fk",
          "tableFrom": "backup_codes",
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
        "identities_user_provider_idx": {
          "name": "identities_user_provider_idx",
          "columns": [
            {
              "expression": "user_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            },
            {
              "expression": "provider",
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
    "public.mfa_factors": {
      "name": "mfa_factors",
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
        "secret": {
          "name": "secret",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "type": {
          "name": "type",
          "type": "mfa_type",
          "typeSchema": "public",
          "primaryKey": false,
          "notNull": true,
          "default": "'totp'"
        },
        "status": {
          "name": "status",
          "type": "mfa_status",
          "typeSchema": "public",
          "primaryKey": false,
          "notNull": true,
          "default": "'pending'"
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
        "mfa_factors_user_type_idx": {
          "name": "mfa_factors_user_type_idx",
          "columns": [
            {
              "expression": "user_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            },
            {
              "expression": "type",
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
        "mfa_factors_user_id_users_id_fk": {
          "name": "mfa_factors_user_id_users_id_fk",
          "tableFrom": "mfa_factors",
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
    "public.sessions": {
      "name": "sessions",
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
        "token_hash": {
          "name": "token_hash",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "device_fingerprint": {
          "name": "device_fingerprint",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "ip_address": {
          "name": "ip_address",
          "type": "text",
          "primaryKey": false,
          "notNull": false
        },
        "user_agent": {
          "name": "user_agent",
          "type": "text",
          "primaryKey": false,
          "notNull": false
        },
        "expires_at": {
          "name": "expires_at",
          "type": "timestamp",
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
        "last_active_at": {
          "name": "last_active_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {
        "sessions_token_hash_idx": {
          "name": "sessions_token_hash_idx",
          "columns": [
            {
              "expression": "token_hash",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": true,
          "concurrently": false,
          "method": "btree",
          "with": {}
        },
        "sessions_user_id_idx": {
          "name": "sessions_user_id_idx",
          "columns": [
            {
              "expression": "user_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "sessions_user_id_users_id_fk": {
          "name": "sessions_user_id_users_id_fk",
          "tableFrom": "sessions",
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
    "public.organization_invitations": {
      "name": "organization_invitations",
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
        "organizations_id": {
          "name": "organizations_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "role_id": {
          "name": "role_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "invited_by_id": {
          "name": "invited_by_id",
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
        "token": {
          "name": "token",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "expires_at": {
          "name": "expires_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {
        "organization_invitations_token_idx": {
          "name": "organization_invitations_token_idx",
          "columns": [
            {
              "expression": "token",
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
        "organization_invitations_tenant_id_tenants_id_fk": {
          "name": "organization_invitations_tenant_id_tenants_id_fk",
          "tableFrom": "organization_invitations",
          "tableTo": "tenants",
          "columnsFrom": ["tenant_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        },
        "organization_invitations_organizations_id_organizations_id_fk": {
          "name": "organization_invitations_organizations_id_organizations_id_fk",
          "tableFrom": "organization_invitations",
          "tableTo": "organizations",
          "columnsFrom": ["organizations_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        },
        "organization_invitations_role_id_roles_id_fk": {
          "name": "organization_invitations_role_id_roles_id_fk",
          "tableFrom": "organization_invitations",
          "tableTo": "roles",
          "columnsFrom": ["role_id"],
          "columnsTo": ["id"],
          "onDelete": "no action",
          "onUpdate": "no action"
        },
        "organization_invitations_invited_by_id_users_id_fk": {
          "name": "organization_invitations_invited_by_id_users_id_fk",
          "tableFrom": "organization_invitations",
          "tableTo": "users",
          "columnsFrom": ["invited_by_id"],
          "columnsTo": ["id"],
          "onDelete": "no action",
          "onUpdate": "no action"
        }
      },
      "compositePrimaryKeys": {},
      "uniqueConstraints": {},
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    },
    "public.organization_members": {
      "name": "organization_members",
      "schema": "",
      "columns": {
        "organizationId_id": {
          "name": "organizationId_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "user_id": {
          "name": "user_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "role_id": {
          "name": "role_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {
        "organization_members_organization_id_idx": {
          "name": "organization_members_organization_id_idx",
          "columns": [
            {
              "expression": "organizationId_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        },
        "organization_members_user_id_idx": {
          "name": "organization_members_user_id_idx",
          "columns": [
            {
              "expression": "user_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "organization_members_organizationId_id_organizations_id_fk": {
          "name": "organization_members_organizationId_id_organizations_id_fk",
          "tableFrom": "organization_members",
          "tableTo": "organizations",
          "columnsFrom": ["organizationId_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        },
        "organization_members_user_id_users_id_fk": {
          "name": "organization_members_user_id_users_id_fk",
          "tableFrom": "organization_members",
          "tableTo": "users",
          "columnsFrom": ["user_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        },
        "organization_members_role_id_roles_id_fk": {
          "name": "organization_members_role_id_roles_id_fk",
          "tableFrom": "organization_members",
          "tableTo": "roles",
          "columnsFrom": ["role_id"],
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
    "public.organizations": {
      "name": "organizations",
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
        "logoUrl": {
          "name": "logoUrl",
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
        "updated_at": {
          "name": "updated_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {
        "organizations_tenant_id_idx": {
          "name": "organizations_tenant_id_idx",
          "columns": [
            {
              "expression": "tenant_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        },
        "organizations_slug_idx": {
          "name": "organizations_slug_idx",
          "columns": [
            {
              "expression": "slug",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "organizations_tenant_id_tenants_id_fk": {
          "name": "organizations_tenant_id_tenants_id_fk",
          "tableFrom": "organizations",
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
    },
    "public.permissions": {
      "name": "permissions",
      "schema": "",
      "columns": {
        "id": {
          "name": "id",
          "type": "uuid",
          "primaryKey": true,
          "notNull": true,
          "default": "gen_random_uuid()"
        },
        "key": {
          "name": "key",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "description": {
          "name": "description",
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
        "permissions_key_unique": {
          "name": "permissions_key_unique",
          "nullsNotDistinct": false,
          "columns": ["key"]
        }
      },
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    },
    "public.role_permissions": {
      "name": "role_permissions",
      "schema": "",
      "columns": {
        "role_id": {
          "name": "role_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "permission_id": {
          "name": "permission_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        }
      },
      "indexes": {},
      "foreignKeys": {
        "role_permissions_role_id_roles_id_fk": {
          "name": "role_permissions_role_id_roles_id_fk",
          "tableFrom": "role_permissions",
          "tableTo": "roles",
          "columnsFrom": ["role_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        },
        "role_permissions_permission_id_permissions_id_fk": {
          "name": "role_permissions_permission_id_permissions_id_fk",
          "tableFrom": "role_permissions",
          "tableTo": "permissions",
          "columnsFrom": ["permission_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        }
      },
      "compositePrimaryKeys": {
        "role_permissions_role_id_permission_id_pk": {
          "name": "role_permissions_role_id_permission_id_pk",
          "columns": ["role_id", "permission_id"]
        }
      },
      "uniqueConstraints": {},
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    },
    "public.roles": {
      "name": "roles",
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
        "name": {
          "name": "name",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "description": {
          "name": "description",
          "type": "text",
          "primaryKey": false,
          "notNull": false
        },
        "isSystem": {
          "name": "isSystem",
          "type": "boolean",
          "primaryKey": false,
          "notNull": false,
          "default": false
        },
        "role": {
          "name": "role",
          "type": "user_roles",
          "typeSchema": "public",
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
        "roles_tenant_id_idx": {
          "name": "roles_tenant_id_idx",
          "columns": [
            {
              "expression": "tenant_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "roles_tenant_id_tenants_id_fk": {
          "name": "roles_tenant_id_tenants_id_fk",
          "tableFrom": "roles",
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
    },
    "public.outbox": {
      "name": "outbox",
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
        "event_name": {
          "name": "event_name",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "payload": {
          "name": "payload",
          "type": "jsonb",
          "primaryKey": false,
          "notNull": true
        },
        "status": {
          "name": "status",
          "type": "outbox_status",
          "typeSchema": "public",
          "primaryKey": false,
          "notNull": true,
          "default": "'PENDING'"
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        },
        "processed_at": {
          "name": "processed_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false
        }
      },
      "indexes": {},
      "foreignKeys": {
        "outbox_tenant_id_tenants_id_fk": {
          "name": "outbox_tenant_id_tenants_id_fk",
          "tableFrom": "outbox",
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
    },
    "public.api_keys": {
      "name": "api_keys",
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
        "name": {
          "name": "name",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "keyHash": {
          "name": "keyHash",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "keyPreview": {
          "name": "keyPreview",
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
        },
        "last_used_at": {
          "name": "last_used_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false
        }
      },
      "indexes": {
        "api_keys_key_hash_idx": {
          "name": "api_keys_key_hash_idx",
          "columns": [
            {
              "expression": "keyHash",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": true,
          "concurrently": false,
          "method": "btree",
          "with": {}
        },
        "api_keys_tenant_id_idx": {
          "name": "api_keys_tenant_id_idx",
          "columns": [
            {
              "expression": "tenant_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "api_keys_tenant_id_tenants_id_fk": {
          "name": "api_keys_tenant_id_tenants_id_fk",
          "tableFrom": "api_keys",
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
    },
    "public.plans": {
      "name": "plans",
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
        "stripe_price_id": {
          "name": "stripe_price_id",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "limits": {
          "name": "limits",
          "type": "jsonb",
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
        "plans_stripe_price_id_unique": {
          "name": "plans_stripe_price_id_unique",
          "nullsNotDistinct": false,
          "columns": ["stripe_price_id"]
        }
      },
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    },
    "public.tenant_oauth_configs": {
      "name": "tenant_oauth_configs",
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
        "provider": {
          "name": "provider",
          "type": "varchar(50)",
          "primaryKey": false,
          "notNull": true
        },
        "client_id": {
          "name": "client_id",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "client_secret": {
          "name": "client_secret",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "is_enabled": {
          "name": "is_enabled",
          "type": "boolean",
          "primaryKey": false,
          "notNull": true,
          "default": true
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
        "tenant_provider_idx": {
          "name": "tenant_provider_idx",
          "columns": [
            {
              "expression": "tenant_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            },
            {
              "expression": "provider",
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
        "tenant_oauth_configs_tenant_id_tenants_id_fk": {
          "name": "tenant_oauth_configs_tenant_id_tenants_id_fk",
          "tableFrom": "tenant_oauth_configs",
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
        "theme": {
          "name": "theme",
          "type": "jsonb",
          "primaryKey": false,
          "notNull": false
        },
        "stripe_customer_id": {
          "name": "stripe_customer_id",
          "type": "text",
          "primaryKey": false,
          "notNull": false
        },
        "subscription_status": {
          "name": "subscription_status",
          "type": "subscription_status",
          "typeSchema": "public",
          "primaryKey": false,
          "notNull": false
        },
        "plan_id": {
          "name": "plan_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": false
        },
        "current_period_end": {
          "name": "current_period_end",
          "type": "timestamp",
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
        "updated_at": {
          "name": "updated_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {},
      "foreignKeys": {
        "tenants_plan_id_plans_id_fk": {
          "name": "tenants_plan_id_plans_id_fk",
          "tableFrom": "tenants",
          "tableTo": "plans",
          "columnsFrom": ["plan_id"],
          "columnsTo": ["id"],
          "onDelete": "no action",
          "onUpdate": "no action"
        }
      },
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
          "type": "user_roles",
          "typeSchema": "public",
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
  "enums": {
    "public.mfa_status": {
      "name": "mfa_status",
      "schema": "public",
      "values": ["pending", "active"]
    },
    "public.mfa_type": {
      "name": "mfa_type",
      "schema": "public",
      "values": ["totp"]
    },
    "public.outbox_status": {
      "name": "outbox_status",
      "schema": "public",
      "values": ["PENDING", "PROCESSED"]
    },
    "public.user_roles": {
      "name": "user_roles",
      "schema": "public",
      "values": ["admin", "member", "moderator"]
    },
    "public.subscription_status": {
      "name": "subscription_status",
      "schema": "public",
      "values": ["trialing", "active", "past_due", "canceled", "unpaid"]
    }
  },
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
  "id": "d06661fe-7b9c-4ff6-912b-4315eb381054",
  "prevId": "f01166dd-438c-453d-9eaa-61f12cd8737c",
  "version": "7",
  "dialect": "postgresql",
  "tables": {
    "public.backup_codes": {
      "name": "backup_codes",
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
        "code_hash": {
          "name": "code_hash",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "used_at": {
          "name": "used_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {
        "backup_codes_code_hash_idx": {
          "name": "backup_codes_code_hash_idx",
          "columns": [
            {
              "expression": "code_hash",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": true,
          "concurrently": false,
          "method": "btree",
          "with": {}
        },
        "backup_codes_user_id_idx": {
          "name": "backup_codes_user_id_idx",
          "columns": [
            {
              "expression": "user_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "backup_codes_user_id_users_id_fk": {
          "name": "backup_codes_user_id_users_id_fk",
          "tableFrom": "backup_codes",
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
        "identities_user_provider_idx": {
          "name": "identities_user_provider_idx",
          "columns": [
            {
              "expression": "user_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            },
            {
              "expression": "provider",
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
    "public.mfa_factors": {
      "name": "mfa_factors",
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
        "secret": {
          "name": "secret",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "type": {
          "name": "type",
          "type": "mfa_type",
          "typeSchema": "public",
          "primaryKey": false,
          "notNull": true,
          "default": "'totp'"
        },
        "status": {
          "name": "status",
          "type": "mfa_status",
          "typeSchema": "public",
          "primaryKey": false,
          "notNull": true,
          "default": "'pending'"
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
        "mfa_factors_user_type_idx": {
          "name": "mfa_factors_user_type_idx",
          "columns": [
            {
              "expression": "user_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            },
            {
              "expression": "type",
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
        "mfa_factors_user_id_users_id_fk": {
          "name": "mfa_factors_user_id_users_id_fk",
          "tableFrom": "mfa_factors",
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
    "public.sessions": {
      "name": "sessions",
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
        "token_hash": {
          "name": "token_hash",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "device_fingerprint": {
          "name": "device_fingerprint",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "ip_address": {
          "name": "ip_address",
          "type": "text",
          "primaryKey": false,
          "notNull": false
        },
        "user_agent": {
          "name": "user_agent",
          "type": "text",
          "primaryKey": false,
          "notNull": false
        },
        "expires_at": {
          "name": "expires_at",
          "type": "timestamp",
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
        "last_active_at": {
          "name": "last_active_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {
        "sessions_token_hash_idx": {
          "name": "sessions_token_hash_idx",
          "columns": [
            {
              "expression": "token_hash",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": true,
          "concurrently": false,
          "method": "btree",
          "with": {}
        },
        "sessions_user_id_idx": {
          "name": "sessions_user_id_idx",
          "columns": [
            {
              "expression": "user_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "sessions_user_id_users_id_fk": {
          "name": "sessions_user_id_users_id_fk",
          "tableFrom": "sessions",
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
    "public.organization_invitations": {
      "name": "organization_invitations",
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
        "organizations_id": {
          "name": "organizations_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "role_id": {
          "name": "role_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "invited_by_id": {
          "name": "invited_by_id",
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
        "token": {
          "name": "token",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "expires_at": {
          "name": "expires_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {
        "organization_invitations_token_idx": {
          "name": "organization_invitations_token_idx",
          "columns": [
            {
              "expression": "token",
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
        "organization_invitations_tenant_id_tenants_id_fk": {
          "name": "organization_invitations_tenant_id_tenants_id_fk",
          "tableFrom": "organization_invitations",
          "tableTo": "tenants",
          "columnsFrom": ["tenant_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        },
        "organization_invitations_organizations_id_organizations_id_fk": {
          "name": "organization_invitations_organizations_id_organizations_id_fk",
          "tableFrom": "organization_invitations",
          "tableTo": "organizations",
          "columnsFrom": ["organizations_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        },
        "organization_invitations_role_id_roles_id_fk": {
          "name": "organization_invitations_role_id_roles_id_fk",
          "tableFrom": "organization_invitations",
          "tableTo": "roles",
          "columnsFrom": ["role_id"],
          "columnsTo": ["id"],
          "onDelete": "no action",
          "onUpdate": "no action"
        },
        "organization_invitations_invited_by_id_users_id_fk": {
          "name": "organization_invitations_invited_by_id_users_id_fk",
          "tableFrom": "organization_invitations",
          "tableTo": "users",
          "columnsFrom": ["invited_by_id"],
          "columnsTo": ["id"],
          "onDelete": "no action",
          "onUpdate": "no action"
        }
      },
      "compositePrimaryKeys": {},
      "uniqueConstraints": {},
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    },
    "public.organization_members": {
      "name": "organization_members",
      "schema": "",
      "columns": {
        "organizationId_id": {
          "name": "organizationId_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "user_id": {
          "name": "user_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "role_id": {
          "name": "role_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {
        "organization_members_organization_id_idx": {
          "name": "organization_members_organization_id_idx",
          "columns": [
            {
              "expression": "organizationId_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        },
        "organization_members_user_id_idx": {
          "name": "organization_members_user_id_idx",
          "columns": [
            {
              "expression": "user_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "organization_members_organizationId_id_organizations_id_fk": {
          "name": "organization_members_organizationId_id_organizations_id_fk",
          "tableFrom": "organization_members",
          "tableTo": "organizations",
          "columnsFrom": ["organizationId_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        },
        "organization_members_user_id_users_id_fk": {
          "name": "organization_members_user_id_users_id_fk",
          "tableFrom": "organization_members",
          "tableTo": "users",
          "columnsFrom": ["user_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        },
        "organization_members_role_id_roles_id_fk": {
          "name": "organization_members_role_id_roles_id_fk",
          "tableFrom": "organization_members",
          "tableTo": "roles",
          "columnsFrom": ["role_id"],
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
    "public.organizations": {
      "name": "organizations",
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
        "logoUrl": {
          "name": "logoUrl",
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
        "updated_at": {
          "name": "updated_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {
        "organizations_tenant_id_idx": {
          "name": "organizations_tenant_id_idx",
          "columns": [
            {
              "expression": "tenant_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        },
        "organizations_slug_idx": {
          "name": "organizations_slug_idx",
          "columns": [
            {
              "expression": "slug",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "organizations_tenant_id_tenants_id_fk": {
          "name": "organizations_tenant_id_tenants_id_fk",
          "tableFrom": "organizations",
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
    },
    "public.permissions": {
      "name": "permissions",
      "schema": "",
      "columns": {
        "id": {
          "name": "id",
          "type": "uuid",
          "primaryKey": true,
          "notNull": true,
          "default": "gen_random_uuid()"
        },
        "key": {
          "name": "key",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "description": {
          "name": "description",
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
        "permissions_key_unique": {
          "name": "permissions_key_unique",
          "nullsNotDistinct": false,
          "columns": ["key"]
        }
      },
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    },
    "public.role_permissions": {
      "name": "role_permissions",
      "schema": "",
      "columns": {
        "role_id": {
          "name": "role_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        },
        "permission_id": {
          "name": "permission_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": true
        }
      },
      "indexes": {},
      "foreignKeys": {
        "role_permissions_role_id_roles_id_fk": {
          "name": "role_permissions_role_id_roles_id_fk",
          "tableFrom": "role_permissions",
          "tableTo": "roles",
          "columnsFrom": ["role_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        },
        "role_permissions_permission_id_permissions_id_fk": {
          "name": "role_permissions_permission_id_permissions_id_fk",
          "tableFrom": "role_permissions",
          "tableTo": "permissions",
          "columnsFrom": ["permission_id"],
          "columnsTo": ["id"],
          "onDelete": "cascade",
          "onUpdate": "no action"
        }
      },
      "compositePrimaryKeys": {
        "role_permissions_role_id_permission_id_pk": {
          "name": "role_permissions_role_id_permission_id_pk",
          "columns": ["role_id", "permission_id"]
        }
      },
      "uniqueConstraints": {},
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    },
    "public.roles": {
      "name": "roles",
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
        "name": {
          "name": "name",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "description": {
          "name": "description",
          "type": "text",
          "primaryKey": false,
          "notNull": false
        },
        "isSystem": {
          "name": "isSystem",
          "type": "boolean",
          "primaryKey": false,
          "notNull": false,
          "default": false
        },
        "role": {
          "name": "role",
          "type": "user_roles",
          "typeSchema": "public",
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
        "roles_tenant_id_idx": {
          "name": "roles_tenant_id_idx",
          "columns": [
            {
              "expression": "tenant_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "roles_tenant_id_tenants_id_fk": {
          "name": "roles_tenant_id_tenants_id_fk",
          "tableFrom": "roles",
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
    },
    "public.outbox": {
      "name": "outbox",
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
        "event_name": {
          "name": "event_name",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "payload": {
          "name": "payload",
          "type": "jsonb",
          "primaryKey": false,
          "notNull": true
        },
        "status": {
          "name": "status",
          "type": "outbox_status",
          "typeSchema": "public",
          "primaryKey": false,
          "notNull": true,
          "default": "'PENDING'"
        },
        "created_at": {
          "name": "created_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        },
        "processed_at": {
          "name": "processed_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false
        }
      },
      "indexes": {},
      "foreignKeys": {
        "outbox_tenant_id_tenants_id_fk": {
          "name": "outbox_tenant_id_tenants_id_fk",
          "tableFrom": "outbox",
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
    },
    "public.api_keys": {
      "name": "api_keys",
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
        "name": {
          "name": "name",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "keyHash": {
          "name": "keyHash",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "keyPreview": {
          "name": "keyPreview",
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
        },
        "last_used_at": {
          "name": "last_used_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false
        }
      },
      "indexes": {
        "api_keys_key_hash_idx": {
          "name": "api_keys_key_hash_idx",
          "columns": [
            {
              "expression": "keyHash",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": true,
          "concurrently": false,
          "method": "btree",
          "with": {}
        },
        "api_keys_tenant_id_idx": {
          "name": "api_keys_tenant_id_idx",
          "columns": [
            {
              "expression": "tenant_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            }
          ],
          "isUnique": false,
          "concurrently": false,
          "method": "btree",
          "with": {}
        }
      },
      "foreignKeys": {
        "api_keys_tenant_id_tenants_id_fk": {
          "name": "api_keys_tenant_id_tenants_id_fk",
          "tableFrom": "api_keys",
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
    },
    "public.plans": {
      "name": "plans",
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
        "stripe_price_id": {
          "name": "stripe_price_id",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "limits": {
          "name": "limits",
          "type": "jsonb",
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
        "plans_stripe_price_id_unique": {
          "name": "plans_stripe_price_id_unique",
          "nullsNotDistinct": false,
          "columns": ["stripe_price_id"]
        }
      },
      "policies": {},
      "checkConstraints": {},
      "isRLSEnabled": false
    },
    "public.tenant_oauth_configs": {
      "name": "tenant_oauth_configs",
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
        "provider": {
          "name": "provider",
          "type": "varchar(50)",
          "primaryKey": false,
          "notNull": true
        },
        "client_id": {
          "name": "client_id",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "client_secret": {
          "name": "client_secret",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "is_enabled": {
          "name": "is_enabled",
          "type": "boolean",
          "primaryKey": false,
          "notNull": true,
          "default": true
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
        "tenant_provider_idx": {
          "name": "tenant_provider_idx",
          "columns": [
            {
              "expression": "tenant_id",
              "isExpression": false,
              "asc": true,
              "nulls": "last"
            },
            {
              "expression": "provider",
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
        "tenant_oauth_configs_tenant_id_tenants_id_fk": {
          "name": "tenant_oauth_configs_tenant_id_tenants_id_fk",
          "tableFrom": "tenant_oauth_configs",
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
        "theme": {
          "name": "theme",
          "type": "jsonb",
          "primaryKey": false,
          "notNull": false
        },
        "stripe_customer_id": {
          "name": "stripe_customer_id",
          "type": "text",
          "primaryKey": false,
          "notNull": false
        },
        "subscription_status": {
          "name": "subscription_status",
          "type": "subscription_status",
          "typeSchema": "public",
          "primaryKey": false,
          "notNull": false
        },
        "plan_id": {
          "name": "plan_id",
          "type": "uuid",
          "primaryKey": false,
          "notNull": false
        },
        "current_period_end": {
          "name": "current_period_end",
          "type": "timestamp",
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
        "updated_at": {
          "name": "updated_at",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "default": "now()"
        }
      },
      "indexes": {},
      "foreignKeys": {
        "tenants_plan_id_plans_id_fk": {
          "name": "tenants_plan_id_plans_id_fk",
          "tableFrom": "tenants",
          "tableTo": "plans",
          "columnsFrom": ["plan_id"],
          "columnsTo": ["id"],
          "onDelete": "no action",
          "onUpdate": "no action"
        }
      },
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
          "type": "user_roles",
          "typeSchema": "public",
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
    },
    "public.tenant_webhooks": {
      "name": "tenant_webhooks",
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
        "url": {
          "name": "url",
          "type": "text",
          "primaryKey": false,
          "notNull": true
        },
        "eventSubscriptions": {
          "name": "eventSubscriptions",
          "type": "jsonb",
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
      "foreignKeys": {
        "tenant_webhooks_tenant_id_tenants_id_fk": {
          "name": "tenant_webhooks_tenant_id_tenants_id_fk",
          "tableFrom": "tenant_webhooks",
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
  "enums": {
    "public.mfa_status": {
      "name": "mfa_status",
      "schema": "public",
      "values": ["pending", "active"]
    },
    "public.mfa_type": {
      "name": "mfa_type",
      "schema": "public",
      "values": ["totp"]
    },
    "public.outbox_status": {
      "name": "outbox_status",
      "schema": "public",
      "values": ["PENDING", "PROCESSED"]
    },
    "public.user_roles": {
      "name": "user_roles",
      "schema": "public",
      "values": ["admin", "member", "moderator"]
    },
    "public.subscription_status": {
      "name": "subscription_status",
      "schema": "public",
      "values": ["trialing", "active", "past_due", "canceled", "unpaid"]
    }
  },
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

## File: packages\database\src\connection.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: Library requirement */

import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema/index';

export type DatabaseInstance = PostgresJsDatabase<typeof schema>;

let instance: DatabaseInstance | null = null;
let client: postgres.Sql | null = null;

export const connect = (
  url: string,
  options: postgres.Options<Record<string, never>> = {},
): DatabaseInstance => {
  if (instance) return instance;

  client = postgres(url, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
    onnotice: () => {
      //
    },
    ...options,
  });

  instance = drizzle(client, { schema });
  return instance;
};

export const getDb = (): DatabaseInstance => {
  if (!instance) {
    throw new Error('Database not initialized. Call connect(url) first.');
  }
  return instance;
};

export const close = async () => {
  if (client) {
    await client.end();
    client = null;
    instance = null;
  }
};
```

---

## File: packages\database\src\error-map.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: We can't really change these because we used these names in our database Schemas. */
import type { MessageKey } from '@axiom/utils';

export const DB_CONSTRAINT_MAP: Record<string, MessageKey> = {
  users_tenant_email_idx: 'AUTH.USER_ALREADY_EXISTS',
  tenants_slug_unique: 'SYSTEM.INVALID_REQUEST_BODY',
  mfa_factors_user_type_idx: 'MFA.ALREADY_ENABLED',
  identities_user_provider_idx: 'AUTH.INVALID_CREDENTIALS',
  sessions_token_hash_idx: 'AUTH.INVALID_SESSION',
  backup_codes_code_hash_idx: 'SYSTEM.INTERNAL_ERROR',
  tenant_provider_idx: 'SYSTEM.INVALID_REQUEST_BODY',
  organizations_slug_idx: 'SYSTEM.INVALID_REQUEST_BODY',
} as const;
```

---

## File: packages\database\src\error-translator.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: Postgresql Lib uses */
import { ApiError } from '@axiom/utils';
import { DB_CONSTRAINT_MAP } from './error-map';

const isPostgresError = (err: unknown): err is { code: string; constraint_name?: string } => {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as { code: unknown }).code === 'string' &&
    'severity' in err
  );
};

export const handleDatabaseError = (err: unknown) => {
  const dbError = err instanceof Error && 'cause' in err ? err.cause : err;

  if (isPostgresError(dbError)) {
    if (dbError.code === '23505') {
      if (dbError.constraint_name && DB_CONSTRAINT_MAP[dbError.constraint_name]) {
        throw new ApiError(DB_CONSTRAINT_MAP[dbError.constraint_name]);
      }
    } else if (dbError.code === '23503') {
      throw new ApiError('SYSTEM.FOREIGN_KEY_VIOLATION');
    } else {
      throw new ApiError('SYSTEM.INTERNAL_ERROR');
    }
  }

  throw err;
};
```

---

## File: packages\database\src\index.ts

```typescript
export * from 'drizzle-orm';
export { and, asc, desc, eq, inArray, not, or, sql } from 'drizzle-orm';
export { drizzle } from 'drizzle-orm/postgres-js';
export { default as postgres } from 'postgres';
export { close, connect, type DatabaseInstance, getDb } from './connection';
export * from './error-translator';
export * from './repositories/backup-code.repository';
export * from './repositories/key.repository';
export * from './repositories/mfa.repository';
export * from './repositories/outbox.repository';
export * from './repositories/tenant.repository';
export * from './repositories/user.repository';
export * from './repositories/webhook.repository';
export * as schema from './schema/index';
export * from './tenant-access';
export * from './testing/factories';
export * from './unit-of-work';
```

---

## File: packages\database\src\tenant-access.test.ts

```typescript
import { env } from '@axiom/utils/env';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import * as schema from './schema/index';
import { tenants, users } from './schema/index';
import { TenantScope } from './tenant-access';

describe('Tenant Isolation Layer', () => {
  const connectionString = env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is missing');

  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  let tenantIdA: string;
  let tenantIdB: string;

  beforeEach(async () => {
    const suffix = crypto.randomUUID();
    const [tA] = await db
      .insert(tenants)
      .values({
        name: `Alpha Corp-${suffix}`,
        slug: `alpha-${suffix}`,
      })
      .returning();
    const [tB] = await db
      .insert(tenants)
      .values({ name: `Beta Corp-${suffix}`, slug: `beta-${suffix}` })
      .returning();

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
    const results = await scope.users.getUsers();

    expect(results).toHaveLength(1);
    expect(results[0].email).toBe('alice@alpha.com');
  });

  it('should not find a user from another tenant by email', async () => {
    const scope = new TenantScope(db, tenantIdA);
    const user = await scope.users.findByEmail('bob@beta.com');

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

    const newUser = await scope.users.create(maliciousInput as any);

    expect(newUser.tenantId).toBe(tenantIdA);
    expect(newUser.tenantId).not.toBe(tenantIdB);
  });
});
```

---

## File: packages\database\src\tenant-access.ts

```typescript
import type { DatabaseInstance } from './connection';
import { BackupCodeRepository } from './repositories/backup-code.repository';
import { InvitationRepository } from './repositories/invitation.repository';
import { OrganizationRepository } from './repositories/organization.repository';
import { TenantRepository } from './repositories/tenant.repository';
import { UserRepository } from './repositories/user.repository';
import { WebhookRepository } from './repositories/webhook.repository';

export class TenantScope {
  private postCommitHooks: Array<() => Promise<void>> = [];
  private stagedEvents: Array<{ eventName: string; payload: unknown }> = [];

  public readonly users: UserRepository;
  public readonly backupCodes: BackupCodeRepository;
  public readonly tenants: TenantRepository;
  public readonly organizations: OrganizationRepository;
  public readonly invitations: InvitationRepository;
  public readonly webhook: WebhookRepository;

  constructor(
    public readonly db: DatabaseInstance,
    readonly tenantId: string,
  ) {
    this.users = new UserRepository(db, tenantId);
    this.backupCodes = new BackupCodeRepository(db);
    this.tenants = new TenantRepository(db);
    this.organizations = new OrganizationRepository(db, tenantId);
    this.invitations = new InvitationRepository(db, tenantId);
    this.webhook = new WebhookRepository(db);
  }

  public addPostCommitHook(fn: () => Promise<void>) {
    this.postCommitHooks.push(fn);
  }

  public getHooks() {
    return this.postCommitHooks;
  }

  public queueEvent(eventName: string, payload: unknown) {
    this.stagedEvents.push({ eventName, payload });
  }

  public getStagedEvents() {
    return this.stagedEvents;
  }
}
```

---

## File: packages\database\src\unit-of-work.test.ts

```typescript
import { env } from '@axiom/utils/env';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as schema from './schema/index';
import { UnitOfWork } from './unit-of-work';

describe('UnitOfWork Transaction', () => {
  const sql = postgres(env.DATABASE_URL);
  const db = drizzle(sql, { schema });
  let tenantId: string;
  let uof: UnitOfWork;

  beforeAll(async () => {
    const [tenant] = await db
      .insert(schema.tenants)
      .values({
        name: 'Transaction Test Tenant',
        slug: `tx-test-${crypto.randomUUID()}`,
      })
      .returning();

    tenantId = tenant.id;
    uof = new UnitOfWork(tenantId, db);
  });

  afterAll(async () => {
    await sql.end();
  });

  it('should rollback changes if an error occurs', async () => {
    const email = `rollback-test-${crypto.randomUUID()}@axiom.com`;

    await expect(
      uof.execute(async (scope) => {
        await scope.db.insert(schema.users).values({
          email,
          tenantId,
          name: 'Rollback User',
        });

        throw new Error('Simulated Failure');
      }),
    ).rejects.toThrow('Simulated Failure');

    const userInDb = await db.select().from(schema.users).where(eq(schema.users.email, email));

    expect(userInDb.length).toBe(0);
  });
});
```

---

## File: packages\database\src\unit-of-work.ts

```typescript
import { OutboxStatus } from '@axiom/config';
import { type DatabaseInstance, getDb } from './connection';
import { handleDatabaseError } from './error-translator';
import * as schema from './schema';
import { TenantScope } from './tenant-access';

export class UnitOfWork {
  private db: DatabaseInstance;
  private tenantId: string;

  constructor(tenantId = 'system', db?: DatabaseInstance) {
    this.db = db ?? getDb();
    this.tenantId = tenantId;
  }

  async execute<T>(callback: (scope: TenantScope) => Promise<T>): Promise<T> {
    return await this.db.transaction(async (tx) => {
      try {
        const scope = new TenantScope(tx, this.tenantId);
        const data = await callback(scope);

        const events = scope.getStagedEvents();
        if (events.length > 0) {
          await tx.insert(schema.outbox).values(
            events.map((e) => ({
              tenantId: this.tenantId,
              eventName: e.eventName,
              payload: e.payload,
              status: OutboxStatus.PENDING,
            })),
          );
        }

        return data;
      } catch (error) {
        handleDatabaseError(error);
        throw error;
      }
    });
  }
}
```

---

## File: packages\database\src\repositories\backup-code.repository.ts

```typescript
import { and, eq, isNull } from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import { backupCodes } from '../schema/index';

export class BackupCodeRepository {
  constructor(private readonly db: DatabaseInstance) {}

  async create(codeHash: string, userId: string): Promise<void> {
    await this.db.insert(backupCodes).values({ userId, codeHash });
  }

  async findUnused(userId: string) {
    return this.db
      .select()
      .from(backupCodes)
      .where(and(eq(backupCodes.userId, userId), isNull(backupCodes.usedAt)));
  }

  async markUsed(codeId: string): Promise<void> {
    await this.db.update(backupCodes).set({ usedAt: new Date() }).where(eq(backupCodes.id, codeId));
  }
}
```

---

## File: packages\database\src\repositories\invitation.repository.ts

```typescript
import { and, eq, gt } from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import {
  type InsertOrganizationInvitation,
  type OrganizationInvitation,
  organizationInvitations,
} from '../schema/index';

export class InvitationRepository {
  constructor(
    private readonly db: DatabaseInstance,
    protected readonly tenantId: string,
  ) {}

  async create(params: InsertOrganizationInvitation): Promise<OrganizationInvitation> {
    const [res] = await this.db.insert(organizationInvitations).values(params).returning();
    return res;
  }

  async findByToken(token: string): Promise<OrganizationInvitation | null> {
    const result = await this.db
      .select()
      .from(organizationInvitations)
      .where(
        and(
          eq(organizationInvitations.token, token),
          eq(organizationInvitations.tenantId, this.tenantId),
          gt(organizationInvitations.expiresAt, new Date()),
        ),
      )
      .limit(1);

    return result[0] ?? null;
  }

  async delete(inviteId: string): Promise<void> {
    await this.db.delete(organizationInvitations).where(eq(organizationInvitations.id, inviteId));
  }
}
```

---

## File: packages\database\src\repositories\key.repository.ts

```typescript
import { and, desc, eq, or } from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import { type InsertKeyRecord, type KeyRecord, keys } from '../schema/index';
import type { TenantScope } from '../tenant-access';
import type { UnitOfWork } from '../unit-of-work';

export class KeyRepository {
  constructor(
    private readonly db: DatabaseInstance,
    protected readonly unitOfWork?: UnitOfWork,
  ) {}

  async create(data: InsertKeyRecord): Promise<{ kid: string }> {
    const [{ id }] = await this.db.insert(keys).values(data).returning({ id: keys.id });

    return { kid: id };
  }

  async findById(id: string): Promise<KeyRecord | undefined> {
    const result = await this.db
      .select()
      .from(keys)
      .where(
        and(
          eq(keys.id, id),
          or(eq(keys.status, 'active'), eq(keys.status, 'standby'), eq(keys.status, 'retired')),
        ),
      )
      .limit(1);
    return result[0];
  }

  async findActiveKey(recordKey?: string): Promise<KeyRecord | undefined> {
    if (recordKey) {
      const result = await this.db
        .select()
        .from(keys)
        .where(and(eq(keys.status, 'active'), eq(keys.id, recordKey)));
      return result[0];
    }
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

    return result.map((r: { publicKey: string }) => r.publicKey);
  }

  async updateStatus(id: string, status: 'active' | 'standby' | 'retired'): Promise<KeyRecord> {
    const result = await this.db.update(keys).set({ status }).where(eq(keys.id, id)).returning();

    return result[0];
  }

  async rotateKey(
    this: KeyRepository & { unitOfWork: UnitOfWork },
    data: InsertKeyRecord,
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

## File: packages\database\src\repositories\mfa.repository.ts

```typescript
import { MfaStatus, MfaType } from '@axiom/config';
import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import { type InsertMfaFactor, type MfaFactor, mfaFactors } from '../schema/index';
import type { UnitOfWork } from '../unit-of-work';

export class MfaRepository {
  constructor(
    private readonly db: DatabaseInstance,
    protected readonly unitOfWork?: UnitOfWork,
  ) {}

  async findPendingByUserId(userId: string, type = MfaType.TOTP): Promise<MfaFactor | undefined> {
    const [record] = await this.db
      .select()
      .from(mfaFactors)
      .where(
        orm.and(
          orm.eq(mfaFactors.userId, userId),
          orm.eq(mfaFactors.type, type),
          orm.eq(mfaFactors.status, MfaStatus.PENDING),
        ),
      )
      .limit(1);
    return record;
  }

  async findActiveByUserId(userId: string, type = MfaType.TOTP): Promise<MfaFactor | undefined> {
    const [record] = await this.db
      .select()
      .from(mfaFactors)
      .where(
        orm.and(
          orm.eq(mfaFactors.userId, userId),
          orm.eq(mfaFactors.type, type),
          orm.eq(mfaFactors.status, MfaStatus.ACTIVE),
        ),
      )
      .limit(1);
    return record;
  }

  async create(data: InsertMfaFactor): Promise<{ id: string }> {
    if (data.status === 'pending') {
      await this.db
        .delete(mfaFactors)
        .where(
          orm.and(
            orm.eq(mfaFactors.userId, data.userId),
            orm.eq(mfaFactors.status, MfaStatus.PENDING),
          ),
        );
    }
    const [record] = await this.db.insert(mfaFactors).values(data).returning({ id: mfaFactors.id });
    return { id: record.id };
  }

  async activate(factorId: string): Promise<void> {
    await this.db
      .update(mfaFactors)
      .set({ status: MfaStatus.ACTIVE, updatedAt: new Date() })
      .where(orm.eq(mfaFactors.id, factorId));
  }
}
```

---

## File: packages\database\src\repositories\organization.repository.ts

```typescript
import type { Permission } from '@axiom/config';
import { and, eq } from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import {
  type Organization,
  type OrganizationMember,
  organizationMembers,
  organizations,
  permissions,
  rolePermissions,
  roles,
} from '../schema/index';

export class OrganizationRepository {
  constructor(
    private readonly db: DatabaseInstance,
    private readonly tenantId: string,
  ) {}

  async create(name: string, slug: string, logoUrl?: string): Promise<Organization> {
    const [res] = await this.db
      .insert(organizations)
      .values({
        name,
        slug,
        logoUrl,
        tenantId: this.tenantId,
      })
      .returning();
    return res;
  }

  async findById(orgId: string): Promise<Organization | undefined> {
    const res = await this.db
      .select()
      .from(organizations)
      .where(and(eq(organizations.id, orgId), eq(organizations.tenantId, this.tenantId)))
      .limit(1);

    return res[0];
  }

  async addMember(
    organizationId: string,
    userId: string,
    roleId: string,
  ): Promise<OrganizationMember> {
    const [res] = await this.db
      .insert(organizationMembers)
      .values({
        organizationId,
        userId,
        roleId,
      })
      .returning();
    return res;
  }

  async getMemberPermissions(organizationId: string, userId: string): Promise<Permission[]> {
    const rows = await this.db
      .select({ key: permissions.key })
      .from(organizationMembers)
      .innerJoin(roles, eq(organizationMembers.roleId, roles.id))
      .innerJoin(rolePermissions, eq(rolePermissions.roleId, roles.id))
      .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
      .where(
        and(
          eq(organizationMembers.organizationId, organizationId),
          eq(organizationMembers.userId, userId),
        ),
      );

    return [...new Set(rows.map((r) => r.key as Permission))];
  }
}
```

---

## File: packages\database\src\repositories\outbox.repository.ts

```typescript
import { OutboxStatus } from '@axiom/config';
import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import { outbox } from '../schema/index';

export class OutboxRepository {
  constructor(private readonly db: DatabaseInstance) {}

  async findPendingByTenant(tenantId: string, limit = 50) {
    return this.db
      .select()
      .from(outbox)
      .where(
        orm.and(orm.eq(outbox.status, OutboxStatus.PENDING), orm.eq(outbox.tenantId, tenantId)),
      )
      .limit(limit);
  }

  async findStalePending(limit = 100, staleThresholdMs = 60000) {
    return this.db
      .select()
      .from(outbox)
      .where(
        orm.and(
          orm.eq(outbox.status, OutboxStatus.PENDING),
          orm.lt(outbox.createdAt, new Date(Date.now() - staleThresholdMs)),
        ),
      )
      .limit(limit);
  }

  async markProcessed(ids: string[]) {
    if (ids.length === 0) return;
    return this.db
      .update(outbox)
      .set({ status: OutboxStatus.PROCESSED, processedAt: new Date() })
      .where(orm.inArray(outbox.id, ids));
  }
}
```

---

## File: packages\database\src\repositories\tenant.repository.ts

```typescript
import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import { type Tenant, type TenantOauthConfig, tenantOauthConfigs, tenants } from '../schema/index';

export class TenantRepository {
  constructor(readonly db: DatabaseInstance) {}

  async getOauthConfig(tenantId: string, provider: string): Promise<TenantOauthConfig | null> {
    return this.db
      .select()
      .from(tenantOauthConfigs)
      .where(
        orm.and(
          orm.eq(tenantOauthConfigs.tenantId, tenantId),
          orm.eq(tenantOauthConfigs.provider, provider),
          orm.eq(tenantOauthConfigs.isEnabled, true),
        ),
      )
      .limit(1)
      .then((rows) => rows[0] ?? null);
  }

  async getBranding(tenantId: string): Promise<Tenant | null> {
    return await this.db
      .select()
      .from(tenants)
      .where(orm.eq(tenants.id, tenantId))
      .limit(1)
      .then((rows) => rows[0] ?? null);
  }

  async updateBranding(
    tenantId: string,
    theme: {
      primaryColor: string;
      logoUrl: string | null;
      companyName: string;
    },
  ): Promise<Tenant | null> {
    const [updatedTenant] = await this.db
      .update(tenants)
      .set({
        theme: {
          primaryColor: theme.primaryColor,
          logoUrl: theme.logoUrl,
          companyName: theme.companyName,
        },
      })
      .where(orm.eq(tenants.id, tenantId))
      .returning();

    return updatedTenant ?? null;
  }
}
```

---

## File: packages\database\src\repositories\user.repository.ts

```typescript
import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import {
  type Identity,
  type InsertIdentity,
  type InsertUser,
  identities,
  type User,
  users,
} from '../schema/index';

export class UserRepository {
  constructor(
    readonly db: DatabaseInstance,
    private readonly tenantId: string,
  ) {}

  async getUsers() {
    return this.db.select().from(users).where(orm.eq(users.tenantId, this.tenantId));
  }

  async findByEmail(email: string) {
    const normalizedEmail = email.toLowerCase().trim();

    return this.db.query.users.findFirst({
      where: orm.and(orm.eq(users.tenantId, this.tenantId), orm.eq(users.email, normalizedEmail)),
      with: {
        identities: true,
      },
    });
  }

  async findById(userId: string) {
    return this.db.query.users.findFirst({
      where: orm.and(orm.eq(users.tenantId, this.tenantId), orm.eq(users.id, userId)),
      with: {
        identities: true,
      },
    });
  }

  async create(
    data: Omit<InsertUser, 'id' | 'tenantId' | 'createdAt' | 'updatedAt'>,
  ): Promise<User> {
    return this.db
      .insert(users)
      .values({
        ...data,
        email: data.email.toLowerCase().trim(),
        tenantId: this.tenantId,
      })
      .returning()
      .then((rows) => rows[0]);
  }

  async createIdentity(
    userId: string,
    provider: string,
    providerId: string,
    data: Omit<
      InsertIdentity,
      'id' | 'userId' | 'provider' | 'providerId' | 'createdAt' | 'lastSignInAt'
    >,
  ): Promise<Identity> {
    return this.db
      .insert(identities)
      .values({
        ...data,
        userId,
        provider,
        providerId: providerId.toLowerCase().trim(),
      })
      .returning()
      .then((rows) => rows[0]);
  }

  async updateIdentitySignIn(identityId: string) {
    return this.db
      .update(identities)
      .set({ lastSignInAt: new Date() })
      .where(orm.eq(identities.id, identityId));
  }
}
```

---

## File: packages\database\src\repositories\webhook.repository.ts

```typescript
import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import { type InsertTenantWebhooks, type TenantWebhooks, tenantWebhooks } from '../schema/webhooks';

export class WebhookRepository {
  constructor(private readonly db: DatabaseInstance) {}

  async create(params: InsertTenantWebhooks): Promise<TenantWebhooks> {
    const [res] = await this.db.insert(tenantWebhooks).values(params).returning();
    return res;
  }

  async findByTenant(tenantId: string): Promise<TenantWebhooks[]> {
    return await this.db
      .select()
      .from(tenantWebhooks)
      .where(orm.eq(tenantWebhooks.tenantId, tenantId));
  }

  async findAllByEvent(tenantId: string, eventName: string): Promise<TenantWebhooks[]> {
    return await this.db
      .select()
      .from(tenantWebhooks)
      .where(
        orm.and(
          orm.eq(tenantWebhooks.tenantId, tenantId),
          orm.sql`${tenantWebhooks.eventSubscriptions} @> ${JSON.stringify([eventName])}::jsonb`,
        ),
      );
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(tenantWebhooks).where(orm.eq(tenantWebhooks.id, id));
  }
}
```

---

## File: packages\database\src\schema\auth.ts

```typescript
import { MfaStatus, MfaType } from '@axiom/config';
import * as pg from 'drizzle-orm/pg-core';
import { mfaStatusEnum, mfaTypeEnum } from './enums';
import { users } from './users';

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
  (table) => [pg.uniqueIndex('identities_user_provider_idx').on(table.userId, table.provider)],
);

export type Identity = typeof identities.$inferSelect;
export type InsertIdentity = typeof identities.$inferInsert;

export const keys = pg.pgTable('keys', {
  id: pg.text('id').primaryKey(),
  publicKey: pg.text('public_key').notNull(),
  privateKey: pg.text('private_key').notNull(),
  algorithm: pg.text('algorithm').notNull().default('EdDSA'),
  status: pg.varchar('status', { length: 20 }).notNull().default('active'),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  expiresAt: pg.timestamp('expires_at'),
});

export type KeyRecord = typeof keys.$inferSelect;
export type InsertKeyRecord = typeof keys.$inferInsert;

export const sessions = pg.pgTable(
  'sessions',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    userId: pg
      .uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: pg.text('token_hash').notNull(),
    deviceFingerprint: pg.text('device_fingerprint').notNull(),
    ipAddress: pg.text('ip_address'),
    userAgent: pg.text('user_agent'),
    expiresAt: pg.timestamp('expires_at').notNull(),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    lastActiveAt: pg.timestamp('last_active_at').defaultNow().notNull(),
  },
  (table) => [
    pg.uniqueIndex('sessions_token_hash_idx').on(table.tokenHash),
    pg.index('sessions_user_id_idx').on(table.userId),
  ],
);

export type Session = typeof sessions.$inferSelect;
export type InsertSession = typeof sessions.$inferInsert;

export const mfaFactors = pg.pgTable(
  'mfa_factors',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    userId: pg
      .uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    secret: pg.text('secret').notNull(),
    type: mfaTypeEnum('type').notNull().default(MfaType.TOTP),
    status: mfaStatusEnum('status').notNull().default(MfaStatus.PENDING),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [pg.uniqueIndex('mfa_factors_user_type_idx').on(table.userId, table.type)],
);

export type MfaFactor = typeof mfaFactors.$inferSelect;
export type InsertMfaFactor = typeof mfaFactors.$inferInsert;

export const backupCodes = pg.pgTable(
  'backup_codes',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    userId: pg
      .uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    codeHash: pg.text('code_hash').notNull(),
    usedAt: pg.timestamp('used_at'),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    pg.uniqueIndex('backup_codes_code_hash_idx').on(table.codeHash),
    pg.index('backup_codes_user_id_idx').on(table.userId),
  ],
);

export type BackupCode = typeof backupCodes.$inferSelect;
export type InsertBackupCode = typeof backupCodes.$inferInsert;
```

---

## File: packages\database\src\schema\enums.ts

```typescript
import { MfaStatus, MfaType, OutboxStatus, SubscriptionStatus, UserRole } from '@axiom/config';
import * as pg from 'drizzle-orm/pg-core';

export const rolesEnum = pg.pgEnum('user_roles', [
  UserRole.ADMIN,
  UserRole.MEMBER,
  UserRole.MODERATOR,
]);

export const mfaStatusEnum = pg.pgEnum('mfa_status', [MfaStatus.PENDING, MfaStatus.ACTIVE]);
export const mfaTypeEnum = pg.pgEnum('mfa_type', [MfaType.TOTP]);
export const outboxStatusEnum = pg.pgEnum('outbox_status', [
  OutboxStatus.PENDING,
  OutboxStatus.PROCESSED,
]);
export const subscriptionStatusEnum = pg.pgEnum('subscription_status', [
  SubscriptionStatus.TRIALING,
  SubscriptionStatus.ACTIVE,
  SubscriptionStatus.PAST_DUE,
  SubscriptionStatus.CANCELED,
  SubscriptionStatus.UNPAID,
]);
```

---

## File: packages\database\src\schema\index.ts

```typescript
export * from './auth';
export * from './enums';
export * from './organizations';
export * from './outbox';
export * from './relations';
export * from './tenants';
export * from './users';
export * from './webhooks';
```

---

## File: packages\database\src\schema\organizations.ts

```typescript
import { UserRole } from '@axiom/config';
import * as pg from 'drizzle-orm/pg-core';
import { rolesEnum } from './enums';
import { tenants } from './tenants';
import { users } from './users';

export const organizations = pg.pgTable(
  'organizations',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: pg.text('name').notNull(),
    slug: pg.text('slug').notNull(),
    logoUrl: pg.text('logoUrl'),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    pg.index('organizations_tenant_id_idx').on(table.tenantId),
    pg.index('organizations_slug_idx').on(table.slug),
  ],
);

export type Organization = typeof organizations.$inferSelect;
export type InsertOrganization = typeof organizations.$inferInsert;

export const roles = pg.pgTable(
  'roles',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: pg.text('name').notNull(),
    description: pg.text('description'),
    isSystem: pg.boolean('isSystem').default(false),
    role: rolesEnum('role').notNull().default(UserRole.MEMBER),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [pg.index('roles_tenant_id_idx').on(table.tenantId)],
);

export type Role = typeof roles.$inferSelect;
export type InsertRole = typeof roles.$inferInsert;

export const permissions = pg.pgTable('permissions', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  key: pg.text('key').notNull().unique(),
  description: pg.text('description'),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
});

export type PermissionRecord = typeof permissions.$inferSelect;
export type InsertPermissionRecord = typeof permissions.$inferInsert;

export const rolePermissions = pg.pgTable(
  'role_permissions',
  {
    roleId: pg
      .uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    permissionId: pg
      .uuid('permission_id')
      .notNull()
      .references(() => permissions.id, { onDelete: 'cascade' }),
  },
  (table) => [pg.primaryKey({ columns: [table.roleId, table.permissionId] })],
);

export type RolePermission = typeof rolePermissions.$inferSelect;
export type InsertRolePermission = typeof rolePermissions.$inferInsert;

export const organizationMembers = pg.pgTable(
  'organization_members',
  {
    organizationId: pg
      .uuid('organizationId_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    userId: pg
      .uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    roleId: pg
      .uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    pg.index('organization_members_organization_id_idx').on(table.organizationId),
    pg.index('organization_members_user_id_idx').on(table.userId),
  ],
);

export type OrganizationMember = typeof organizationMembers.$inferSelect;
export type InsertOrganizationMember = typeof organizationMembers.$inferInsert;

export const organizationInvitations = pg.pgTable(
  'organization_invitations',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    organizationId: pg
      .uuid('organizations_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    roleId: pg
      .uuid('role_id')
      .notNull()
      .references(() => roles.id),
    invitedBy: pg
      .uuid('invited_by_id')
      .notNull()
      .references(() => users.id),
    email: pg.text('email').notNull(),
    token: pg.text('token').notNull(),
    expiresAt: pg.timestamp('expires_at').defaultNow().notNull(),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [pg.uniqueIndex('organization_invitations_token_idx').on(table.token)],
);

export type OrganizationInvitation = typeof organizationInvitations.$inferSelect;
export type InsertOrganizationInvitation = typeof organizationInvitations.$inferInsert;
```

---

## File: packages\database\src\schema\outbox.ts

```typescript
import { OutboxStatus } from '@axiom/config';
import * as pg from 'drizzle-orm/pg-core';
import { outboxStatusEnum } from './enums';
import { tenants } from './tenants';

export const outbox = pg.pgTable('outbox', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  tenantId: pg
    .uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  eventName: pg.text('event_name').notNull(),
  payload: pg.jsonb('payload').notNull(),
  status: outboxStatusEnum('status').notNull().default(OutboxStatus.PENDING),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  processedAt: pg.timestamp('processed_at'),
});

export type OutboxEvent = typeof outbox.$inferSelect;
export type InsertOutboxEvent = typeof outbox.$inferInsert;
```

---

## File: packages\database\src\schema\relations.ts

```typescript
import { relations } from 'drizzle-orm';
import { backupCodes, identities, mfaFactors, sessions } from './auth';
import { organizationMembers, organizations, roles } from './organizations';
import { outbox } from './outbox';
import { apiKeys, plans, tenantOauthConfigs, tenants } from './tenants';
import { users } from './users';
import { tenantWebhooks } from './webhooks';

export const usersRelations = relations(users, ({ one, many }) => ({
  tenant: one(tenants, { fields: [users.tenantId], references: [tenants.id] }),
  identities: many(identities),
  mfaFactors: many(mfaFactors),
  backupCodes: many(backupCodes),
  organizationMembers: many(organizationMembers),
}));

export const identitiesRelations = relations(identities, ({ one }) => ({
  user: one(users, { fields: [identities.userId], references: [users.id] }),
}));

export const outboxRelations = relations(outbox, ({ one }) => ({
  tenant: one(tenants, { fields: [outbox.tenantId], references: [tenants.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const mfaFactorsRelations = relations(mfaFactors, ({ one }) => ({
  user: one(users, { fields: [mfaFactors.userId], references: [users.id] }),
}));

export const backupCodesRelations = relations(backupCodes, ({ one }) => ({
  user: one(users, { fields: [backupCodes.userId], references: [users.id] }),
}));

export const tenantOauthConfigsRelations = relations(tenantOauthConfigs, ({ one }) => ({
  tenant: one(tenants, { fields: [tenantOauthConfigs.tenantId], references: [tenants.id] }),
}));

export const tenantsRelations = relations(tenants, ({ one, many }) => ({
  plan: one(plans, {
    fields: [tenants.planId],
    references: [plans.id],
  }),
  users: many(users),
  oauthConfigs: many(tenantOauthConfigs),
  apiKeys: many(apiKeys),
  organizations: many(organizations),
  webhooks: many(tenantWebhooks),
}));

export const tenantWebhooksRelations = relations(tenantWebhooks, ({ one }) => ({
  tenant: one(tenants, { fields: [tenantWebhooks.tenantId], references: [tenants.id] }),
}));

export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  tenant: one(tenants, { fields: [apiKeys.tenantId], references: [tenants.id] }),
}));

export const organizationsRelations = relations(organizations, ({ many, one }) => ({
  tenant: one(tenants, { fields: [organizations.tenantId], references: [tenants.id] }),
  organizationMembers: many(organizationMembers),
}));

export const organizationMembersRelations = relations(organizationMembers, ({ one }) => ({
  user: one(users, { fields: [organizationMembers.userId], references: [users.id] }),
  organization: one(organizations, {
    fields: [organizationMembers.organizationId],
    references: [organizations.id],
  }),
  role: one(roles, { fields: [organizationMembers.roleId], references: [roles.id] }),
}));

export const plansRelations = relations(plans, ({ many }) => ({
  tenants: many(tenants),
}));
```

---

## File: packages\database\src\schema\tenants.ts

```typescript
import * as pg from 'drizzle-orm/pg-core';
import { subscriptionStatusEnum } from './enums';

export const tenants = pg.pgTable('tenants', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  name: pg.text('name').notNull(),
  slug: pg.text('slug').notNull().unique(),

  theme: pg.jsonb('theme').$type<{
    primaryColor: string;
    logoUrl: string | null;
    companyName: string;
  }>(),

  stripeCustomerId: pg.text('stripe_customer_id'),
  subscriptionStatus: subscriptionStatusEnum('subscription_status'),
  planId: pg.uuid('plan_id').references(() => plans.id),
  currentPeriodEnd: pg.timestamp('current_period_end'),

  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
});

export type Tenant = typeof tenants.$inferSelect;
export type InsertTenant = typeof tenants.$inferInsert;

export const plans = pg.pgTable('plans', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  name: pg.text('name').notNull(),
  stripePriceId: pg.text('stripe_price_id').notNull().unique(),
  limits: pg.jsonb('limits').notNull().$type<{
    maxUsers: number;
    maxOrgs: number;
  }>(),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
});

export type Plan = typeof plans.$inferSelect;
export type InsertPlan = typeof plans.$inferInsert;

export const tenantOauthConfigs = pg.pgTable(
  'tenant_oauth_configs',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    provider: pg.varchar('provider', { length: 50 }).notNull(),
    clientId: pg.text('client_id').notNull(),
    clientSecret: pg.text('client_secret').notNull(),
    isEnabled: pg.boolean('is_enabled').default(true).notNull(),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [pg.uniqueIndex('tenant_provider_idx').on(table.tenantId, table.provider)],
);
export type TenantOauthConfig = typeof tenantOauthConfigs.$inferSelect;
export type InsertTenantOauthConfig = typeof tenantOauthConfigs.$inferInsert;
export const apiKeys = pg.pgTable(
  'api_keys',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: pg.text('name').notNull(),
    keyHash: pg.text('keyHash').notNull(),
    keyPreview: pg.text('keyPreview').notNull(),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
    lastUsedAt: pg.timestamp('last_used_at'),
  },
  (table) => [
    pg.uniqueIndex('api_keys_key_hash_idx').on(table.keyHash),
    pg.index('api_keys_tenant_id_idx').on(table.tenantId),
  ],
);
export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = typeof apiKeys.$inferInsert;
```

---

## File: packages\database\src\schema\users.ts

```typescript
import { UserRole } from '@axiom/config';
import * as pg from 'drizzle-orm/pg-core';
import { rolesEnum } from './enums';
import { tenants } from './tenants';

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
    role: rolesEnum('role').notNull().default(UserRole.MEMBER),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [pg.uniqueIndex('users_tenant_email_idx').on(table.tenantId, table.email)],
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
```

---

## File: packages\database\src\schema\webhooks.ts

```typescript
import * as pg from 'drizzle-orm/pg-core';
import { tenants } from './tenants';

export const tenantWebhooks = pg.pgTable('tenant_webhooks', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  tenantId: pg
    .uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  url: pg.text().notNull(),
  eventSubscriptions: pg.jsonb().notNull(),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
});

export type TenantWebhooks = typeof tenantWebhooks.$inferSelect;
export type InsertTenantWebhooks = typeof tenantWebhooks.$inferInsert;
```

---

## File: packages\database\src\testing\factories.ts

```typescript
import { getFakeIp, getFakeUserAgent } from '@axiom/utils/testing';
import { faker } from '@faker-js/faker';
import type { DatabaseInstance } from '../connection';
import {
  type InsertIdentity,
  type InsertTenant,
  type InsertUser,
  identities,
  tenants,
  users,
} from '../schema/index';

export { getFakeIp, getFakeUserAgent };

export const createTenantData = (overrides?: Partial<InsertTenant>) => {
  const name = faker.company.name();
  return {
    name,
    slug: faker.helpers.slugify(name).toLowerCase() + faker.string.alphanumeric(5),
    ...overrides,
  };
};

export const createUserData = (tenantId: string, overrides?: Partial<InsertUser>) => {
  return {
    email: faker.internet.email().toLowerCase(),
    name: faker.person.fullName(),
    tenantId,
    ...overrides,
  };
};

export const insertTenant = async (db: DatabaseInstance, overrides?: Partial<InsertTenant>) => {
  const data = createTenantData(overrides);
  const [record] = await db.insert(tenants).values(data).returning();
  return record;
};

export const insertUser = async (
  db: DatabaseInstance,
  tenantId: string,
  overrides?: Partial<InsertUser>,
) => {
  const data = createUserData(tenantId, overrides);
  const [record] = await db.insert(users).values(data).returning();
  return record;
};

export const insertIdentity = async (
  db: DatabaseInstance,
  userId: string,
  overrides?: Partial<InsertIdentity>,
) => {
  const [record] = await db
    .insert(identities)
    .values({
      userId,
      provider: 'email',
      providerId: faker.internet.email().toLowerCase(),
      passwordHash: faker.string.alphanumeric(60),
      ...overrides,
    })
    .returning();
  return record;
};
```

---

## File: packages\email-templates\package.json

```json
{
  "name": "@axiom/email-templates",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "scripts": {
    "dev": "email dev",
    "build": "tsup src/index.ts --format esm --dts",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@react-email/components": "^1.0.10",
    "react": "^19.2.4",
    "react-dom": "^19.2.4"
  },
  "devDependencies": {
    "@types/react": "^19.2.14",
    "react-email": "^5.2.10",
    "tsup": "^8.5.1"
  }
}
```

---

## File: packages\email-templates\tsconfig.json

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src",
    "jsx": "react-jsx"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

---

## File: packages\email-templates\src\index.ts

```typescript
export { render } from '@react-email/components';
export * from './templates/WelcomeEmail';
```

---

## File: packages\email-templates\src\templates\WelcomeEmail.tsx

```tsx
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';
import type React from 'react';

export interface WelcomeEmailProps {
  name: string;
  dashboardUrl: string;
}

export const WelcomeEmail: React.FC<WelcomeEmailProps> = ({ name, dashboardUrl }) => {
  return (
    <Html>
      <Head />
      <Preview>{`Welcome to Axiom, ${name}!`}</Preview>
      <Body style={{ backgroundColor: '#f9f9f9', fontFamily: 'Arial, sans-serif' }}>
        <Container
          style={{
            width: '480px',
            margin: '0 auto',
            padding: '20px',
            backgroundColor: '#ffffff',
            borderRadius: '8px',
          }}
        >
          <Section>
            <Heading style={{ color: '#000000' }}>Welcome to Axiom!</Heading>
            <Text style={{ fontSize: '16px', lineHeight: '24px', color: '#333333' }}>
              Hi {name}, we're excited to have you here.
            </Text>
            <Button
              href={dashboardUrl}
              style={{
                backgroundColor: '#000000',
                color: '#ffffff',
                textDecoration: 'none',
                padding: '12px 24px',
                borderRadius: '4px',
                display: 'inline-block',
                marginTop: '16px',
              }}
            >
              Go to Dashboard
            </Button>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};
```

---

## File: packages\protos\package.json

```json
{
  "name": "@axiom/protos",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "generate": "protoc --plugin=protoc-gen-ts_proto=node_modules\\.bin\\protoc-gen-ts_proto.cmd --ts_proto_out=./src/generated --ts_proto_opt=esModuleInterop=true,forceDefaultImport=true,outputServices=generic-definitions,useOptionals=all -I ./src ./src/*.proto",
    "build": "pnpm run generate",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.9.3"
  },
  "dependencies": {
    "@bufbuild/protobuf": "^2.11.0",
    "nice-grpc-web": "^3.3.9"
  }
}
```

---

## File: packages\protos\RPC_STANDARDS.md

```markdown
# Axiom gRPC Communication Standards

## 1. Naming Conventions

To ensure consistency across the distributed system, all Protobuf definitions must adhere to the following:

- **Services**: Must use `PascalCase` and end with the suffix `Service` (e.g., `UserService`).
- **Methods**: Must use `PascalCase` (e.g., `GetUser`).
- **Messages**: Must use `PascalCase` (e.g., `GetUserRequest`).
- **Fields**: Must use `snake_case` in `.proto` files. The `ts-proto` pipeline will automatically convert these to `camelCase` for TypeScript usage.
- **Enums**: Enum names must be `PascalCase`, and values must be `SCREAMING_SNAKE_CASE` prefixed with the enum name to avoid collisions.

## 2. Versioning Strategy

Axiom uses a "Package-Based Versioning" strategy.

- Every `.proto` file must reside in a versioned namespace: `axiom.[service].v[N]`.
- Breaking changes (removing fields, renaming methods) require the creation of a new version directory (e.g., `v2`).
- Non-breaking changes (adding optional fields) can be applied to the current version.

## 3. Error Handling & Mapping

Internal `ApiError` instances from `@axiom/utils` must be mapped to standard gRPC status codes when crossing the service boundary:

| Axiom Message Category        | gRPC Status Code        | Description                               |
| :---------------------------- | :---------------------- | :---------------------------------------- |
| `AUTH.INVALID_CREDENTIALS`    | `UNAUTHENTICATED` (16)  | Missing or invalid authentication.        |
| `AUTH.SESSION_HIJACKED`       | `PERMISSION_DENIED` (7) | Valid auth, but insufficient permissions. |
| `SYSTEM.INVALID_REQUEST_BODY` | `INVALID_ARGUMENT` (3)  | Client specified an invalid argument.     |
| `AUTH.USER_NOT_FOUND`         | `NOT_FOUND` (5)         | The requested resource was not found.     |
| `SYSTEM.INTERNAL_ERROR`       | `INTERNAL` (13)         | Unexpected server-side failure.           |

## 4. Service-to-Service Security

All internal RPC communication is protected via **Metadata Authentication**:

1. **The Secret**: A shared `INTERNAL_SERVICE_SECRET` must be configured in both the Edge and Control Plane environments.
2. **The Header**: Every request from the Edge must include an `authorization` metadata header.
3. **The Format**: The header value must be a Bearer token: `Bearer <INTERNAL_SERVICE_SECRET>`.
4. **Validation**: The Control Plane gRPC server must implement an interceptor that rejects any request with a missing or mismatched secret.
```

---

## File: packages\protos\tsconfig.json

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## File: packages\protos\src\audit_service.proto

```
syntax = "proto3";

package axiom.audit.v1;

message CreateAuditLogRequest {
  string tenant_id = 1;
  string actor_id = 2;
  string event = 3;
  string ip_address = 4;
  string metadata_json = 5;
}

message AuditLogResponse {
  bool success = 1;
}

service AuditService {
  rpc RecordEvent (CreateAuditLogRequest) returns (AuditLogResponse);
}
```

---

## File: packages\protos\src\contract.test.ts

```typescript
import { describe, expect, it } from 'vitest';
import { createAxiomClient } from './factory';
import { UserServiceDefinition } from './generated/user_service';

describe('gRPC Contract Integrity', () => {
  it('should generate a valid client for the User Service', async () => {
    const client = createAxiomClient(UserServiceDefinition, 'http://localhost:50051');

    expect(client).toBeDefined();
    expect(client.getUser).toBeDefined();
    expect(typeof client.getUser).toBe('function');
  });
});
```

---

## File: packages\protos\src\factory.ts

```typescript
import {
  type Client,
  createChannel,
  createClientFactory,
  type ServiceDefinition,
} from 'nice-grpc-web';

const clientFactory = createClientFactory();

interface TsProtoMethodDefinition {
  readonly name: string;
  readonly requestType: object;
  readonly requestStream: boolean;
  readonly responseType: object;
  readonly responseStream: boolean;
  readonly options: object;
}

interface TsProtoServiceDefinition {
  readonly [method: string]: TsProtoMethodDefinition;
}

export const createAxiomClient = <T extends TsProtoServiceDefinition>(
  definition: { methods: T },
  baseUrl: string,
): Client<T & ServiceDefinition> => {
  const channel = createChannel(baseUrl);
  return clientFactory.create(
    definition.methods as unknown as ServiceDefinition,
    channel,
  ) as Client<T & ServiceDefinition>;
};
```

---

## File: packages\protos\src\index.ts

```typescript
export * from './factory';
export * as AuditService from './generated/audit_service';
export * as TenantService from './generated/tenant_service';
export * as UserService from './generated/user_service';
```

---

## File: packages\protos\src\tenant_service.proto

```
syntax = "proto3";

package axiom.tenant.v1;

message GetTenantRequest {
  string id = 1;
}

message TenantResponse {
  string id = 1;
  string name = 2;
  string slug = 3;
  optional string primary_color = 4;
  optional string logo_url = 5;
}

service TenantService {
  rpc GetTenantConfig (GetTenantRequest) returns (TenantResponse);
}
```

---

## File: packages\protos\src\user_service.proto

```
syntax = "proto3";

package axiom.user.v1;

message GetUserRequest {
  string id = 1;
}

message UserResponse {
  string id = 1;
  string email = 2;
  optional string name = 3;
  string role = 4;
  string tenant_id = 5;
}

service UserService {
  rpc GetUser (GetUserRequest) returns (UserResponse);
}
```

---

## File: packages\protos\src\generated\audit_service.ts

```typescript
// Code generated by protoc-gen-ts_proto. DO NOT EDIT.
// versions:
//   protoc-gen-ts_proto  v2.11.5
//   protoc               v7.34.0
// source: audit_service.proto

/* eslint-disable */
import { BinaryReader, BinaryWriter } from "@bufbuild/protobuf/wire";

export const protobufPackage = "axiom.audit.v1";

export interface CreateAuditLogRequest {
  tenantId?: string | undefined;
  actorId?: string | undefined;
  event?: string | undefined;
  ipAddress?: string | undefined;
  metadataJson?: string | undefined;
}

export interface AuditLogResponse {
  success?: boolean | undefined;
}

function createBaseCreateAuditLogRequest(): CreateAuditLogRequest {
  return { tenantId: "", actorId: "", event: "", ipAddress: "", metadataJson: "" };
}

export const CreateAuditLogRequest: MessageFns<CreateAuditLogRequest> = {
  encode(message: CreateAuditLogRequest, writer: BinaryWriter = new BinaryWriter()): BinaryWriter {
    if (message.tenantId !== undefined && message.tenantId !== "") {
      writer.uint32(10).string(message.tenantId);
    }
    if (message.actorId !== undefined && message.actorId !== "") {
      writer.uint32(18).string(message.actorId);
    }
    if (message.event !== undefined && message.event !== "") {
      writer.uint32(26).string(message.event);
    }
    if (message.ipAddress !== undefined && message.ipAddress !== "") {
      writer.uint32(34).string(message.ipAddress);
    }
    if (message.metadataJson !== undefined && message.metadataJson !== "") {
      writer.uint32(42).string(message.metadataJson);
    }
    return writer;
  },

  decode(input: BinaryReader | Uint8Array, length?: number): CreateAuditLogRequest {
    const reader = input instanceof BinaryReader ? input : new BinaryReader(input);
    const end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseCreateAuditLogRequest();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1: {
          if (tag !== 10) {
            break;
          }

          message.tenantId = reader.string();
          continue;
        }
        case 2: {
          if (tag !== 18) {
            break;
          }

          message.actorId = reader.string();
          continue;
        }
        case 3: {
          if (tag !== 26) {
            break;
          }

          message.event = reader.string();
          continue;
        }
        case 4: {
          if (tag !== 34) {
            break;
          }

          message.ipAddress = reader.string();
          continue;
        }
        case 5: {
          if (tag !== 42) {
            break;
          }

          message.metadataJson = reader.string();
          continue;
        }
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skip(tag & 7);
    }
    return message;
  },

  fromJSON(object: any): CreateAuditLogRequest {
    return {
      tenantId: isSet(object.tenantId)
        ? globalThis.String(object.tenantId)
        : isSet(object.tenant_id)
        ? globalThis.String(object.tenant_id)
        : "",
      actorId: isSet(object.actorId)
        ? globalThis.String(object.actorId)
        : isSet(object.actor_id)
        ? globalThis.String(object.actor_id)
        : "",
      event: isSet(object.event) ? globalThis.String(object.event) : "",
      ipAddress: isSet(object.ipAddress)
        ? globalThis.String(object.ipAddress)
        : isSet(object.ip_address)
        ? globalThis.String(object.ip_address)
        : "",
      metadataJson: isSet(object.metadataJson)
        ? globalThis.String(object.metadataJson)
        : isSet(object.metadata_json)
        ? globalThis.String(object.metadata_json)
        : "",
    };
  },

  toJSON(message: CreateAuditLogRequest): unknown {
    const obj: any = {};
    if (message.tenantId !== undefined && message.tenantId !== "") {
      obj.tenantId = message.tenantId;
    }
    if (message.actorId !== undefined && message.actorId !== "") {
      obj.actorId = message.actorId;
    }
    if (message.event !== undefined && message.event !== "") {
      obj.event = message.event;
    }
    if (message.ipAddress !== undefined && message.ipAddress !== "") {
      obj.ipAddress = message.ipAddress;
    }
    if (message.metadataJson !== undefined && message.metadataJson !== "") {
      obj.metadataJson = message.metadataJson;
    }
    return obj;
  },

  create<I extends Exact<DeepPartial<CreateAuditLogRequest>, I>>(base?: I): CreateAuditLogRequest {
    return CreateAuditLogRequest.fromPartial(base ?? ({} as any));
  },
  fromPartial<I extends Exact<DeepPartial<CreateAuditLogRequest>, I>>(object: I): CreateAuditLogRequest {
    const message = createBaseCreateAuditLogRequest();
    message.tenantId = object.tenantId ?? "";
    message.actorId = object.actorId ?? "";
    message.event = object.event ?? "";
    message.ipAddress = object.ipAddress ?? "";
    message.metadataJson = object.metadataJson ?? "";
    return message;
  },
};

function createBaseAuditLogResponse(): AuditLogResponse {
  return { success: false };
}

export const AuditLogResponse: MessageFns<AuditLogResponse> = {
  encode(message: AuditLogResponse, writer: BinaryWriter = new BinaryWriter()): BinaryWriter {
    if (message.success !== undefined && message.success !== false) {
      writer.uint32(8).bool(message.success);
    }
    return writer;
  },

  decode(input: BinaryReader | Uint8Array, length?: number): AuditLogResponse {
    const reader = input instanceof BinaryReader ? input : new BinaryReader(input);
    const end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseAuditLogResponse();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1: {
          if (tag !== 8) {
            break;
          }

          message.success = reader.bool();
          continue;
        }
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skip(tag & 7);
    }
    return message;
  },

  fromJSON(object: any): AuditLogResponse {
    return { success: isSet(object.success) ? globalThis.Boolean(object.success) : false };
  },

  toJSON(message: AuditLogResponse): unknown {
    const obj: any = {};
    if (message.success !== undefined && message.success !== false) {
      obj.success = message.success;
    }
    return obj;
  },

  create<I extends Exact<DeepPartial<AuditLogResponse>, I>>(base?: I): AuditLogResponse {
    return AuditLogResponse.fromPartial(base ?? ({} as any));
  },
  fromPartial<I extends Exact<DeepPartial<AuditLogResponse>, I>>(object: I): AuditLogResponse {
    const message = createBaseAuditLogResponse();
    message.success = object.success ?? false;
    return message;
  },
};

export type AuditServiceDefinition = typeof AuditServiceDefinition;
export const AuditServiceDefinition = {
  name: "AuditService",
  fullName: "axiom.audit.v1.AuditService",
  methods: {
    recordEvent: {
      name: "RecordEvent",
      requestType: CreateAuditLogRequest as typeof CreateAuditLogRequest,
      requestStream: false,
      responseType: AuditLogResponse as typeof AuditLogResponse,
      responseStream: false,
      options: {},
    },
  },
} as const;

type Builtin = Date | Function | Uint8Array | string | number | boolean | undefined;

export type DeepPartial<T> = T extends Builtin ? T
  : T extends globalThis.Array<infer U> ? globalThis.Array<DeepPartial<U>>
  : T extends ReadonlyArray<infer U> ? ReadonlyArray<DeepPartial<U>>
  : T extends {} ? { [K in keyof T]?: DeepPartial<T[K]> }
  : Partial<T>;

type KeysOfUnion<T> = T extends T ? keyof T : never;
export type Exact<P, I extends P> = P extends Builtin ? P
  : P & { [K in keyof P]: Exact<P[K], I[K]> } & { [K in Exclude<keyof I, KeysOfUnion<P>>]: never };

function isSet(value: any): boolean {
  return value !== null && value !== undefined;
}

export interface MessageFns<T> {
  encode(message: T, writer?: BinaryWriter): BinaryWriter;
  decode(input: BinaryReader | Uint8Array, length?: number): T;
  fromJSON(object: any): T;
  toJSON(message: T): unknown;
  create<I extends Exact<DeepPartial<T>, I>>(base?: I): T;
  fromPartial<I extends Exact<DeepPartial<T>, I>>(object: I): T;
}
```

---

## File: packages\protos\src\generated\tenant_service.ts

```typescript
// Code generated by protoc-gen-ts_proto. DO NOT EDIT.
// versions:
//   protoc-gen-ts_proto  v2.11.5
//   protoc               v7.34.0
// source: tenant_service.proto

/* eslint-disable */
import { BinaryReader, BinaryWriter } from "@bufbuild/protobuf/wire";

export const protobufPackage = "axiom.tenant.v1";

export interface GetTenantRequest {
  id?: string | undefined;
}

export interface TenantResponse {
  id?: string | undefined;
  name?: string | undefined;
  slug?: string | undefined;
  primaryColor?: string | undefined;
  logoUrl?: string | undefined;
}

function createBaseGetTenantRequest(): GetTenantRequest {
  return { id: "" };
}

export const GetTenantRequest: MessageFns<GetTenantRequest> = {
  encode(message: GetTenantRequest, writer: BinaryWriter = new BinaryWriter()): BinaryWriter {
    if (message.id !== undefined && message.id !== "") {
      writer.uint32(10).string(message.id);
    }
    return writer;
  },

  decode(input: BinaryReader | Uint8Array, length?: number): GetTenantRequest {
    const reader = input instanceof BinaryReader ? input : new BinaryReader(input);
    const end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseGetTenantRequest();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1: {
          if (tag !== 10) {
            break;
          }

          message.id = reader.string();
          continue;
        }
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skip(tag & 7);
    }
    return message;
  },

  fromJSON(object: any): GetTenantRequest {
    return { id: isSet(object.id) ? globalThis.String(object.id) : "" };
  },

  toJSON(message: GetTenantRequest): unknown {
    const obj: any = {};
    if (message.id !== undefined && message.id !== "") {
      obj.id = message.id;
    }
    return obj;
  },

  create<I extends Exact<DeepPartial<GetTenantRequest>, I>>(base?: I): GetTenantRequest {
    return GetTenantRequest.fromPartial(base ?? ({} as any));
  },
  fromPartial<I extends Exact<DeepPartial<GetTenantRequest>, I>>(object: I): GetTenantRequest {
    const message = createBaseGetTenantRequest();
    message.id = object.id ?? "";
    return message;
  },
};

function createBaseTenantResponse(): TenantResponse {
  return { id: "", name: "", slug: "", primaryColor: undefined, logoUrl: undefined };
}

export const TenantResponse: MessageFns<TenantResponse> = {
  encode(message: TenantResponse, writer: BinaryWriter = new BinaryWriter()): BinaryWriter {
    if (message.id !== undefined && message.id !== "") {
      writer.uint32(10).string(message.id);
    }
    if (message.name !== undefined && message.name !== "") {
      writer.uint32(18).string(message.name);
    }
    if (message.slug !== undefined && message.slug !== "") {
      writer.uint32(26).string(message.slug);
    }
    if (message.primaryColor !== undefined) {
      writer.uint32(34).string(message.primaryColor);
    }
    if (message.logoUrl !== undefined) {
      writer.uint32(42).string(message.logoUrl);
    }
    return writer;
  },

  decode(input: BinaryReader | Uint8Array, length?: number): TenantResponse {
    const reader = input instanceof BinaryReader ? input : new BinaryReader(input);
    const end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseTenantResponse();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1: {
          if (tag !== 10) {
            break;
          }

          message.id = reader.string();
          continue;
        }
        case 2: {
          if (tag !== 18) {
            break;
          }

          message.name = reader.string();
          continue;
        }
        case 3: {
          if (tag !== 26) {
            break;
          }

          message.slug = reader.string();
          continue;
        }
        case 4: {
          if (tag !== 34) {
            break;
          }

          message.primaryColor = reader.string();
          continue;
        }
        case 5: {
          if (tag !== 42) {
            break;
          }

          message.logoUrl = reader.string();
          continue;
        }
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skip(tag & 7);
    }
    return message;
  },

  fromJSON(object: any): TenantResponse {
    return {
      id: isSet(object.id) ? globalThis.String(object.id) : "",
      name: isSet(object.name) ? globalThis.String(object.name) : "",
      slug: isSet(object.slug) ? globalThis.String(object.slug) : "",
      primaryColor: isSet(object.primaryColor)
        ? globalThis.String(object.primaryColor)
        : isSet(object.primary_color)
        ? globalThis.String(object.primary_color)
        : undefined,
      logoUrl: isSet(object.logoUrl)
        ? globalThis.String(object.logoUrl)
        : isSet(object.logo_url)
        ? globalThis.String(object.logo_url)
        : undefined,
    };
  },

  toJSON(message: TenantResponse): unknown {
    const obj: any = {};
    if (message.id !== undefined && message.id !== "") {
      obj.id = message.id;
    }
    if (message.name !== undefined && message.name !== "") {
      obj.name = message.name;
    }
    if (message.slug !== undefined && message.slug !== "") {
      obj.slug = message.slug;
    }
    if (message.primaryColor !== undefined) {
      obj.primaryColor = message.primaryColor;
    }
    if (message.logoUrl !== undefined) {
      obj.logoUrl = message.logoUrl;
    }
    return obj;
  },

  create<I extends Exact<DeepPartial<TenantResponse>, I>>(base?: I): TenantResponse {
    return TenantResponse.fromPartial(base ?? ({} as any));
  },
  fromPartial<I extends Exact<DeepPartial<TenantResponse>, I>>(object: I): TenantResponse {
    const message = createBaseTenantResponse();
    message.id = object.id ?? "";
    message.name = object.name ?? "";
    message.slug = object.slug ?? "";
    message.primaryColor = object.primaryColor ?? undefined;
    message.logoUrl = object.logoUrl ?? undefined;
    return message;
  },
};

export type TenantServiceDefinition = typeof TenantServiceDefinition;
export const TenantServiceDefinition = {
  name: "TenantService",
  fullName: "axiom.tenant.v1.TenantService",
  methods: {
    getTenantConfig: {
      name: "GetTenantConfig",
      requestType: GetTenantRequest as typeof GetTenantRequest,
      requestStream: false,
      responseType: TenantResponse as typeof TenantResponse,
      responseStream: false,
      options: {},
    },
  },
} as const;

type Builtin = Date | Function | Uint8Array | string | number | boolean | undefined;

export type DeepPartial<T> = T extends Builtin ? T
  : T extends globalThis.Array<infer U> ? globalThis.Array<DeepPartial<U>>
  : T extends ReadonlyArray<infer U> ? ReadonlyArray<DeepPartial<U>>
  : T extends {} ? { [K in keyof T]?: DeepPartial<T[K]> }
  : Partial<T>;

type KeysOfUnion<T> = T extends T ? keyof T : never;
export type Exact<P, I extends P> = P extends Builtin ? P
  : P & { [K in keyof P]: Exact<P[K], I[K]> } & { [K in Exclude<keyof I, KeysOfUnion<P>>]: never };

function isSet(value: any): boolean {
  return value !== null && value !== undefined;
}

export interface MessageFns<T> {
  encode(message: T, writer?: BinaryWriter): BinaryWriter;
  decode(input: BinaryReader | Uint8Array, length?: number): T;
  fromJSON(object: any): T;
  toJSON(message: T): unknown;
  create<I extends Exact<DeepPartial<T>, I>>(base?: I): T;
  fromPartial<I extends Exact<DeepPartial<T>, I>>(object: I): T;
}
```

---

## File: packages\protos\src\generated\user_service.ts

```typescript
// Code generated by protoc-gen-ts_proto. DO NOT EDIT.
// versions:
//   protoc-gen-ts_proto  v2.11.5
//   protoc               v7.34.0
// source: user_service.proto

/* eslint-disable */
import { BinaryReader, BinaryWriter } from "@bufbuild/protobuf/wire";

export const protobufPackage = "axiom.user.v1";

export interface GetUserRequest {
  id?: string | undefined;
}

export interface UserResponse {
  id?: string | undefined;
  email?: string | undefined;
  name?: string | undefined;
  role?: string | undefined;
  tenantId?: string | undefined;
}

function createBaseGetUserRequest(): GetUserRequest {
  return { id: "" };
}

export const GetUserRequest: MessageFns<GetUserRequest> = {
  encode(message: GetUserRequest, writer: BinaryWriter = new BinaryWriter()): BinaryWriter {
    if (message.id !== undefined && message.id !== "") {
      writer.uint32(10).string(message.id);
    }
    return writer;
  },

  decode(input: BinaryReader | Uint8Array, length?: number): GetUserRequest {
    const reader = input instanceof BinaryReader ? input : new BinaryReader(input);
    const end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseGetUserRequest();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1: {
          if (tag !== 10) {
            break;
          }

          message.id = reader.string();
          continue;
        }
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skip(tag & 7);
    }
    return message;
  },

  fromJSON(object: any): GetUserRequest {
    return { id: isSet(object.id) ? globalThis.String(object.id) : "" };
  },

  toJSON(message: GetUserRequest): unknown {
    const obj: any = {};
    if (message.id !== undefined && message.id !== "") {
      obj.id = message.id;
    }
    return obj;
  },

  create<I extends Exact<DeepPartial<GetUserRequest>, I>>(base?: I): GetUserRequest {
    return GetUserRequest.fromPartial(base ?? ({} as any));
  },
  fromPartial<I extends Exact<DeepPartial<GetUserRequest>, I>>(object: I): GetUserRequest {
    const message = createBaseGetUserRequest();
    message.id = object.id ?? "";
    return message;
  },
};

function createBaseUserResponse(): UserResponse {
  return { id: "", email: "", name: undefined, role: "", tenantId: "" };
}

export const UserResponse: MessageFns<UserResponse> = {
  encode(message: UserResponse, writer: BinaryWriter = new BinaryWriter()): BinaryWriter {
    if (message.id !== undefined && message.id !== "") {
      writer.uint32(10).string(message.id);
    }
    if (message.email !== undefined && message.email !== "") {
      writer.uint32(18).string(message.email);
    }
    if (message.name !== undefined) {
      writer.uint32(26).string(message.name);
    }
    if (message.role !== undefined && message.role !== "") {
      writer.uint32(34).string(message.role);
    }
    if (message.tenantId !== undefined && message.tenantId !== "") {
      writer.uint32(42).string(message.tenantId);
    }
    return writer;
  },

  decode(input: BinaryReader | Uint8Array, length?: number): UserResponse {
    const reader = input instanceof BinaryReader ? input : new BinaryReader(input);
    const end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseUserResponse();
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1: {
          if (tag !== 10) {
            break;
          }

          message.id = reader.string();
          continue;
        }
        case 2: {
          if (tag !== 18) {
            break;
          }

          message.email = reader.string();
          continue;
        }
        case 3: {
          if (tag !== 26) {
            break;
          }

          message.name = reader.string();
          continue;
        }
        case 4: {
          if (tag !== 34) {
            break;
          }

          message.role = reader.string();
          continue;
        }
        case 5: {
          if (tag !== 42) {
            break;
          }

          message.tenantId = reader.string();
          continue;
        }
      }
      if ((tag & 7) === 4 || tag === 0) {
        break;
      }
      reader.skip(tag & 7);
    }
    return message;
  },

  fromJSON(object: any): UserResponse {
    return {
      id: isSet(object.id) ? globalThis.String(object.id) : "",
      email: isSet(object.email) ? globalThis.String(object.email) : "",
      name: isSet(object.name) ? globalThis.String(object.name) : undefined,
      role: isSet(object.role) ? globalThis.String(object.role) : "",
      tenantId: isSet(object.tenantId)
        ? globalThis.String(object.tenantId)
        : isSet(object.tenant_id)
        ? globalThis.String(object.tenant_id)
        : "",
    };
  },

  toJSON(message: UserResponse): unknown {
    const obj: any = {};
    if (message.id !== undefined && message.id !== "") {
      obj.id = message.id;
    }
    if (message.email !== undefined && message.email !== "") {
      obj.email = message.email;
    }
    if (message.name !== undefined) {
      obj.name = message.name;
    }
    if (message.role !== undefined && message.role !== "") {
      obj.role = message.role;
    }
    if (message.tenantId !== undefined && message.tenantId !== "") {
      obj.tenantId = message.tenantId;
    }
    return obj;
  },

  create<I extends Exact<DeepPartial<UserResponse>, I>>(base?: I): UserResponse {
    return UserResponse.fromPartial(base ?? ({} as any));
  },
  fromPartial<I extends Exact<DeepPartial<UserResponse>, I>>(object: I): UserResponse {
    const message = createBaseUserResponse();
    message.id = object.id ?? "";
    message.email = object.email ?? "";
    message.name = object.name ?? undefined;
    message.role = object.role ?? "";
    message.tenantId = object.tenantId ?? "";
    return message;
  },
};

export type UserServiceDefinition = typeof UserServiceDefinition;
export const UserServiceDefinition = {
  name: "UserService",
  fullName: "axiom.user.v1.UserService",
  methods: {
    getUser: {
      name: "GetUser",
      requestType: GetUserRequest as typeof GetUserRequest,
      requestStream: false,
      responseType: UserResponse as typeof UserResponse,
      responseStream: false,
      options: {},
    },
  },
} as const;

type Builtin = Date | Function | Uint8Array | string | number | boolean | undefined;

export type DeepPartial<T> = T extends Builtin ? T
  : T extends globalThis.Array<infer U> ? globalThis.Array<DeepPartial<U>>
  : T extends ReadonlyArray<infer U> ? ReadonlyArray<DeepPartial<U>>
  : T extends {} ? { [K in keyof T]?: DeepPartial<T[K]> }
  : Partial<T>;

type KeysOfUnion<T> = T extends T ? keyof T : never;
export type Exact<P, I extends P> = P extends Builtin ? P
  : P & { [K in keyof P]: Exact<P[K], I[K]> } & { [K in Exclude<keyof I, KeysOfUnion<P>>]: never };

function isSet(value: any): boolean {
  return value !== null && value !== undefined;
}

export interface MessageFns<T> {
  encode(message: T, writer?: BinaryWriter): BinaryWriter;
  decode(input: BinaryReader | Uint8Array, length?: number): T;
  fromJSON(object: any): T;
  toJSON(message: T): unknown;
  create<I extends Exact<DeepPartial<T>, I>>(base?: I): T;
  fromPartial<I extends Exact<DeepPartial<T>, I>>(object: I): T;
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
    ".": "./src/index.ts",
    "./testing": "./src/testing.ts",
    "./env": "./src/config/env.ts",
    "./env-factory": "./src/config/env-factory.ts",
    "./env-loader": "./src/config/env-loader.ts"
  },
  "scripts": {
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@axiom/config": "workspace:*",
    "pino": "^10.3.1",
    "zod": "^4.3.6"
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
    "rootDir": "src"
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## File: packages\utils\src\errors.ts

```typescript
import { getMessage, type MessageKey } from './lib/messages';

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
  public readonly statusCode: number;
  public readonly code: string;
  public readonly message: string;

  constructor(key: MessageKey, cause?: unknown) {
    const messageObj = getMessage(key);
    super(messageObj.message, cause);
    this.statusCode = messageObj.status;
    this.code = messageObj.code;
    this.message = messageObj.message;
  }
}

export class DatabaseError extends BaseError {}
export class RedisError extends BaseError {}
```

---

## File: packages\utils\src\index.ts

```typescript
export * from './config/env.schema';
export * from './errors';
export * from './lib/fingerprint';
export * from './lib/messages';
export * from './logger';
export * from './types';
```

---

## File: packages\utils\src\logger.ts

```typescript
import pino, { type LoggerOptions } from 'pino';

const isNode = typeof process !== 'undefined' && process.versions?.node;

const isTest =
  isNode && (process.env.NODE_ENV === 'test' || !!process.env.VITEST || 'vitest' in globalThis);

const isDev = isNode && process.env.NODE_ENV === 'development';

const testStream = {
  write: (msg: string) => {
    // biome-ignore lint/suspicious/noConsole: Required for Vitest log capture
    console.log(msg.trim());
  },
};

const getOptions = (): LoggerOptions => {
  if (isTest) {
    return {
      level: 'debug',
      base: undefined,
    };
  }

  if (isDev) {
    return {
      level: process.env.LOG_LEVEL || 'info',
      transport: {
        target: 'pino-pretty',
        options: { colorize: true, translateTime: 'SYS:HH:MM:ss', ignore: 'pid,hostname' },
      },
    };
  }

  return {
    level: process.env.LOG_LEVEL || 'info',
    transport: undefined,
  };
};

export const logger = isTest ? pino(getOptions(), testStream) : pino(getOptions());
```

---

## File: packages\utils\src\testing.ts

```typescript
import { faker } from '@faker-js/faker';
import { expect } from 'vitest';
import { getMessage, type MessageKey } from './lib/messages';
import { logger } from './logger';
import type { ApiResponse } from './types';

export * from './testing/auth-helpers';
export * from './testing/test-env';

export const getFakeIp = (): string => faker.internet.ip();
export const getFakeUserAgent = (): string => faker.internet.userAgent();

export const assertApiResponse = async <T = unknown>(
  res: Response,
  expectedKey: MessageKey,
): Promise<ApiResponse<T> & { status: number; headers: Record<string, string> }> => {
  const expected = getMessage(expectedKey);
  const body = (await res.json()) as ApiResponse<T>;

  const logContext = () => {
    logger.info(`status   — expected: ${expected.status}, got: ${res.status}`);
    logger.info(`message  — expected: ${expected.message}, got: ${body.message}`);
    logger.info(`code     — expected: ${expected.code}, got: ${body.code}`);
  };

  try {
    expect(res.status).toBe(expected.status);
    expect(body.message).toBe(expected.message);
    expect(body.code).toBe(expected.code);

    if (!body.success) {
      expect(body.traceId).toBeDefined();
      expect(body.error).toBeDefined();
    }
  } catch (err) {
    logContext();
    throw err;
  }

  const headers: Record<string, string> = {};
  res.headers.forEach((value, key) => {
    headers[key] = value;
  });

  return { ...body, status: res.status, headers };
};
```

---

## File: packages\utils\src\types.ts

```typescript
export type ApiResponse<T = unknown> =
  | {
      success: true;
      data: T;
      message: string;
      code: string;
      meta?: Record<string, unknown>;
    }
  | {
      success: false;
      error: string;
      message: string;
      code: string;
      traceId: string;
      cause?: unknown;
    };
```

---

## File: packages\utils\src\config\env-factory.ts

```typescript
import { type ZodObject, type ZodRawShape, z } from 'zod';
import { logger } from '../logger';
import { loadEnv } from './env-loader';

export const parseEnv = <T extends ZodRawShape>(schema: ZodObject<T>) => {
  loadEnv();

  try {
    return schema.parse(process.env);
  } catch (err) {
    logger.error('❌ Invalid environment variables:');
    if (err instanceof z.ZodError) {
      const flattened = err.flatten().fieldErrors as Record<string, string[] | undefined>;
      for (const [field, messages] of Object.entries(flattened)) {
        logger.error(`   - ${field}: ${messages?.join(', ')}`);
      }
    } else {
      logger.error(err);
    }
    process.exit(1);
  }
};

export const createEnv = <T extends ZodRawShape>(schema: ZodObject<T>) => {
  return parseEnv(schema) as z.infer<ZodObject<T>>;
};
```

---

## File: packages\utils\src\config\env-loader.ts

```typescript
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';

export type Environment = 'development' | 'test' | 'production';

interface EnvLoaderOptions {
  env?: Environment;
  override?: boolean;
}

const findRootEnv = (startDir: string, fileName: string): string | null => {
  let current = startDir;
  while (current !== path.parse(current).root) {
    const candidate = path.join(current, fileName);
    if (fs.existsSync(candidate)) return candidate;
    current = path.dirname(current);
  }
  return null;
};

export const detectEnvironment = (): Environment => {
  const nodeEnv = globalThis.process?.env?.NODE_ENV?.toLowerCase();
  if (nodeEnv === 'production' || nodeEnv === 'prod') return 'production';
  if (nodeEnv === 'test' || nodeEnv === 'testing') return 'test';
  return 'development';
};

const setProcessEnv = (key: string, value: string) => {
  if (globalThis.process?.env) {
    (process.env as Record<string, string | undefined>)[key] = value;
  }
};

export const loadEnv = (options: EnvLoaderOptions = {}): dotenv.DotenvConfigOutput => {
  const env = options.env ?? detectEnvironment();
  const envFileName = env === 'test' ? '.env.test' : '.env';

  const envFilePath = findRootEnv(process.cwd(), envFileName);

  if (!envFilePath) {
    setProcessEnv('NODE_ENV', env);
    return { parsed: {} };
  }

  const result = dotenv.config({
    path: envFilePath,
    override: options.override ?? true,
    quiet: true,
  });

  if (result.error && globalThis.process?.release?.name === 'node') {
    throw new Error(`Failed to load ${envFileName}: ${result.error.message}`);
  }

  setProcessEnv('NODE_ENV', env);
  return result;
};

export const getEnvironment = (): Environment => detectEnvironment();
export const isProduction = (): boolean => detectEnvironment() === 'production';
export const isDevelopment = (): boolean => detectEnvironment() === 'development';
export const isTest = (): boolean => detectEnvironment() === 'test';
```

---

## File: packages\utils\src\config\env.schema.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: ENV NAMES */
import { z } from 'zod';

export const auditWorkerEnvSchema = z.object({
  CLICKHOUSE_HOST: z.url({ message: 'CLICKHOUSE_HOST must be a valid URL' }),
  CLICKHOUSE_USER: z.string().default('default'),
  CLICKHOUSE_PASSWORD: z.string().optional(),
  CLICKHOUSE_DATABASE: z.string().default('axiom_audit'),
  REDIS_URL: z.url({ message: 'REDIS_URL is required for the stream consumer' }),
});

export type AuditWorkerEnv = z.infer<typeof auditWorkerEnvSchema>;

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).optional().default('info'),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  EDGE_REDIS_URL: z.url(),
  EDGE_REDIS_TOKEN: z.string().min(1),
});

export type EnvSchema = z.infer<typeof envSchema>;

export const emailWorkerEnvSchema = z.object({
  REDIS_URL: z.url(),
  RESEND_API_KEY: z.string().optional(),
  DEFAULT_FROM_EMAIL: z.string(),
  EMAIL_PROVIDER: z.enum(['console', 'resend']).default('console'),
});

export type EmailWorkerEnvSchema = z.infer<typeof emailWorkerEnvSchema>;
```

---

## File: packages\utils\src\config\env.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: ENV NAMES */
import { type EnvSchema, envSchema } from './env.schema';
import { parseEnv } from './env-factory';
import { loadEnv } from './env-loader';

loadEnv();

export const env = parseEnv(envSchema) as EnvSchema;
```

---

## File: packages\utils\src\lib\fingerprint.ts

```typescript
import crypto from 'node:crypto';

export const generateFingerprint = (ip: string, userAgent: string): string => {
  const data = `${ip}|${userAgent}`.toLowerCase().trim();
  const hashedFingerprint = crypto.createHash('sha256').update(data).digest('hex');
  return hashedFingerprint;
};
```

---

## File: packages\utils\src\lib\messages.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: Using this naming convention intentionally for constant keys. */

export const MESSAGES = {
  AUTH: {
    REGISTER_SUCCESS: {
      status: 201,
      message: 'User registered successfully',
      code: 'USER_REGISTERED',
    },
    LOGIN_SUCCESS: {
      status: 200,
      message: 'Login successful',
      code: 'LOGIN_SUCCESS',
    },
    REFRESH_SUCCESS: {
      status: 200,
      message: 'Access and refresh tokens rotated successfully',
      code: 'REFRESH_SUCCESS',
    },
    LOGOUT_SUCCESS: {
      status: 200,
      message: 'Logout successful',
      code: 'LOGOUT_SUCCESS',
    },
    AUTH_HEADER_MISSING: {
      status: 401,
      message: 'Authorization header is missing',
      code: 'AUTH_HEADER_MISSING',
    },
    USER_ALREADY_EXISTS: {
      status: 409,
      message: 'User already exists',
      code: 'USER_ALREADY_EXISTS',
    },
    INVALID_CREDENTIALS: {
      status: 401,
      message: 'Invalid credentials',
      code: 'INVALID_CREDENTIALS',
    },
    INVALID_SESSION: {
      status: 401,
      message: 'Session is invalid or expired',
      code: 'INVALID_SESSION',
    },
    SESSION_HIJACKED: {
      status: 403,
      message: 'Session hijacking detected. Session revoked.',
      code: 'SESSION_HIJACKED',
    },
    USER_NOT_FOUND: { status: 404, message: 'User not found', code: 'USER_NOT_FOUND' },
    MFA_REQUIRED: {
      status: 401,
      message: 'Multi-factor authentication is required',
      code: 'MFA_REQUIRED',
    },
  },

  MFA: {
    SETUP_SUCCESS: {
      status: 200,
      message: 'Multi-factor authentication (MFA) setup completed successfully',
      code: 'SETUP_SUCCESS',
    },
    TOTP_ENABLED: {
      status: 200,
      message: 'TOTP-based MFA has been activated successfully',
      code: 'TOTP_ENABLED',
    },
    ALREADY_ENABLED: {
      status: 409,
      message: 'MFA is already enabled for this user',
      code: 'ALREADY_ENABLED',
    },
    INVALID_CODE: {
      status: 401,
      message: 'The provided MFA code is invalid',
      code: 'INVALID_CODE',
    },
    VERIFICATION_FAILED: {
      status: 401,
      message: 'MFA verification failed',
      code: 'VERIFICATION_FAILED',
    },
    NO_PENDING_FACTOR: {
      status: 400,
      message: 'No pending MFA factor found for verification',
      code: 'NO_PENDING_FACTOR',
    },
  },

  BILLING: {
    PORTAL_SESSION_CREATED: {
      status: 200,
      message: 'Billing management session initialized successfully',
      code: 'BILLING_PORTAL_READY',
    },
    CHECKOUT_SESSION_CREATED: {
      status: 201,
      message: 'Checkout session created successfully',
      code: 'CHECKOUT_READY',
    },
    WEBHOOK_RECEIVED: {
      status: 200,
      message: 'Billing event processed successfully',
      code: 'BILLING_EVENT_PROCESSED',
    },
  },

  SYSTEM: {
    SUCCESS: {
      status: 200,
      message: 'Operation completed successfully',
      code: 'SUCCESS',
    },
    INTERNAL_ERROR: {
      status: 500,
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
    },
    SERVICE_UNAVAILABLE: {
      status: 503,
      message: 'Service is temporarily unavailable',
      code: 'SERVICE_UNAVAILABLE',
    },
    BAD_GATEWAY: {
      status: 502,
      message: 'Bad gateway',
      code: 'BAD_GATEWAY',
    },
    TIMEOUT: {
      status: 504,
      message: 'Request timed out',
      code: 'TIMEOUT',
    },
    RATE_LIMIT_EXCEEDED: {
      status: 429,
      message: 'Too many requests',
      code: 'RATE_LIMIT_EXCEEDED',
    },
    INVALID_REQUEST_HEADERS: {
      status: 400,
      message: 'Invalid request headers',
      code: 'INVALID_REQUEST_HEADERS',
    },
    INVALID_REQUEST_BODY: {
      status: 400,
      message: 'Invalid request body',
      code: 'INVALID_REQUEST_BODY',
    },
    FOREIGN_KEY_VIOLATION: {
      status: 409,
      message: 'Foreign key constraint violation',
      code: 'FOREIGN_KEY_VIOLATION',
    },
    STRIPE_INVALID_SIGNATURE: {
      status: 400,
      message: 'Invalid Stripe signature header',
      code: 'STRIPE_INVALID_SIGNATURE',
    },
    STRIPE_PORTAL_SESSION_FAILED: {
      status: 500,
      message: 'Failed to create Stripe portal session',
      code: 'STRIPE_PORTAL_SESSION_FAILED',
    },
  },

  JWKS: {
    FETCH_SUCCESS: {
      status: 200,
      message: 'JWKS fetched successfully',
      code: 'JWKS_FETCH_SUCCESS',
    },
    FETCH_FAILED: {
      status: 500,
      message: 'Failed to fetch JWKS',
      code: 'JWKS_FETCH_FAILED',
    },
  },

  ORG: {
    CREATED: {
      status: 201,
      message: 'Organization created successfully',
      code: 'ORG_CREATED',
    },
    ROLE_NOT_FOUND: {
      status: 500,
      message: 'Required system role not found for this tenant',
      code: 'ROLE_NOT_FOUND',
    },
    NOT_FOUND: {
      status: 404,
      message: 'Organization not found',
      code: 'ORG_NOT_FOUND',
    },
  },

  TENANT: {
    NOT_FOUND: {
      status: 404,
      message: 'Tenant not found',
      code: 'TENANT_NOT_FOUND',
    },
  },
} as const;

type Messages = typeof MESSAGES;
type Category = keyof Messages;

export type MessageKey = {
  [C in Category]: {
    [K in keyof Messages[C]]: `${C}.${K & string}`;
  }[keyof Messages[C]];
}[Category];

type CategoryCodes = {
  [C in Category]: Messages[C][keyof Messages[C]];
}[Category];

export const getMessage = <K extends MessageKey>(key: K): CategoryCodes => {
  const [category, messageKey] = key.split('.') as [Category, keyof Messages[Category]];
  return MESSAGES[category][messageKey] as CategoryCodes;
};
```

---

## File: packages\utils\src\lib\__tests__\fingerprint.spec.ts

```typescript
import { describe, expect, it } from 'vitest';
import { getFakeIp, getFakeUserAgent } from '../../testing';
import { generateFingerprint } from '../fingerprint';

describe('Fingerprint Unit Testing', () => {
  const data = {
    ip: getFakeIp(),
    userAgent: getFakeUserAgent(),
  };

  it('It should return the same hash for the same IP/UA.', async () => {
    const hash1 = generateFingerprint(data.ip, data.userAgent);
    const hash2 = generateFingerprint(data.ip, data.userAgent);

    expect(hash1).toBe(hash2);
  });

  it('It should return a different hash if the IP changes.', async () => {
    const hash1 = generateFingerprint(data.ip, data.userAgent);
    const hash2 = generateFingerprint(getFakeIp(), data.userAgent);

    expect(hash1).not.toEqual(hash2);
  });
});
```

---

## File: packages\utils\src\testing\auth-helpers.ts

```typescript
import { AUTH_CONFIG } from '@axiom/config';

export const extractRefreshCookie = (headers: Record<string, string>): string | undefined => {
  const setCookie = headers['set-cookie'];
  if (!setCookie) return undefined;

  const cookies = setCookie.split(',');
  const refreshCookie = cookies.find((c) => c.trim().startsWith(`${AUTH_CONFIG.COOKIE_NAME}=`));

  return refreshCookie ? refreshCookie.split(';')[0].trim() : undefined;
};

export const getAuthHeaders = (tenantId: string, token?: string) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Tenant-Id': tenantId,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};
```

---

## File: packages\utils\src\testing\test-env.ts

```typescript
/** biome-ignore-all lint/style/useNamingConvention: Centralized environment bindings for integration tests. */

import { env } from '../config/env';

export const getTestBindings = (prefix?: string) => ({
  APP_ENV: 'test' as const,
  DATABASE_URL: env.DATABASE_URL,
  EDGE_REDIS_URL: env.EDGE_REDIS_URL,
  EDGE_REDIS_TOKEN: env.EDGE_REDIS_TOKEN,
  AUTH_PEPPER: 'test-pepper-secret-value-123456',
  ALLOWED_ORIGINS: 'http://localhost:3000',
  REDIS_PREFIX: prefix,
  STRIPE_SECRET_KEY: 'sk_test_dummy_key',
  STRIPE_WEBHOOK_SECRET: 'whsec_dummy_secret',
});

export type TestBindings = ReturnType<typeof getTestBindings>;
```

---

## File: tests\global-setup.ts

```typescript
import { close, connect, sql } from '@axiom/database';
import { env } from '@axiom/utils/env';
import { loadEnv } from '@axiom/utils/env-loader';
import Redis from 'ioredis';

loadEnv({ env: 'test' });

const setup = async () => {
  const dbUrl = env.DATABASE_URL;
  const redisUrl = env.REDIS_URL;

  if (!dbUrl || !redisUrl) {
    throw new Error('DATABASE_URL or REDIS_URL missing in .env.test');
  }

  const db = connect(dbUrl);
  const redis = new Redis(redisUrl);

  try {
    await redis.ping();

    await db.execute(sql`
      DO $$ DECLARE
        r RECORD;
      BEGIN
        FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
          EXECUTE 'TRUNCATE TABLE ' || quote_ident(r.tablename) || ' CASCADE';
        END LOOP;
      END $$;
    `);

    await redis.flushall();
  } finally {
    await redis.quit();
    await close();
  }
};

export default setup;
```

---

## File: tests\isolation.spec.ts

```typescript
import { env } from '@axiom/utils/env';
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
import { close, connect } from '@axiom/database';
import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { afterAll, beforeAll } from 'vitest';

let redis: Redis;

beforeAll(async () => {
  connect(env.DATABASE_URL);
  redis = new Redis(env.REDIS_URL as string);
});

afterAll(async () => {
  await Promise.allSettled([close(), redis.quit()]);
});

export { redis };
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

