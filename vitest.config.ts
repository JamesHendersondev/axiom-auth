import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    pool: 'threads',
    fileParallelism: true,
    globalSetup: './tests/global-setup.ts',
    setupFiles: ['./tests/setup-file.ts'],
    include: [
      'apps/**/*.{test,spec}.{ts,tsx}',
      'packages/**/*.{test,spec}.{ts,tsx}',
      'tests/**/*.{test,spec}.ts',
    ],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/.{idea,git,cache,output,temp}/**',
    ],
    testTimeout: 10000,
    server: {
      deps: {
        inline: [/@microlabs\/otel-cf-workers/],
      },
    },
  },
  resolve: {
    tsconfigPaths: true,
    alias: [
      {
        find: /^cloudflare:(.*)$/,
        replacement: 'data:text/javascript,export default {}',
      },
      { find: '@axiom/core', replacement: resolve(__dirname, './packages/core/src/index.ts') },
      {
        find: '@axiom/utils/testing',
        replacement: resolve(__dirname, './packages/utils/src/testing.ts'),
      },
      {
        find: '@axiom/utils/env',
        replacement: resolve(__dirname, './packages/utils/src/config/env.ts'),
      },
      {
        find: '@axiom/utils/env-factory',
        replacement: resolve(__dirname, './packages/utils/src/config/env-factory.ts'),
      },
      {
        find: '@axiom/utils/env-loader',
        replacement: resolve(__dirname, './packages/utils/src/config/env-loader.ts'),
      },
      { find: '@axiom/utils', replacement: resolve(__dirname, './packages/utils/src/index.ts') },
      { find: '@axiom/types', replacement: resolve(__dirname, './packages/types/src/index.ts') },
      { find: '@axiom/config', replacement: resolve(__dirname, './packages/config/src/index.ts') },
      {
        find: '@axiom/database',
        replacement: resolve(__dirname, './packages/database/src/index.ts'),
      },
      { find: '@axiom/protos', replacement: resolve(__dirname, './packages/protos/src/index.ts') },
      {
        find: '@axiom/node',
        replacement: resolve(__dirname, './packages/axiom-node/src/index.ts'),
      },
    ],
  },
});
