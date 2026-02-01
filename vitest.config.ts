import { resolve } from 'node:path';

import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    pool: 'threads',
    globalSetup: './tests/global-setup.ts',
    setupFiles: ['./tests/setup-env.ts', './tests/setup-file.ts'],

    // include: [
    //   "apps/**/*.{test,spec}.ts",
    //   "packages/**/*.{test,spec}.ts",
    //   "tests/**/*.{test,spec}.ts",
    // ],
    include: ['tests/isolation.spec.ts'],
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
