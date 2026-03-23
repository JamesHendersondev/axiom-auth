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
      '@axiom/node': resolve(__dirname, './packages/axiom-node/src/index.ts'),
    },
  },
});
