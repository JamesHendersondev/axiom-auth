import { defineConfig } from 'tsup';

/**
 * tsup configuration for the Axiom Node.js SDK.
 *
 * We are building a dual-module library (ESM and CJS) to ensure
 * maximum compatibility with modern and legacy Node.js environments.
 */
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  clean: true,
  minify: true,
  sourcemap: true,
  external: ['jose', 'valibot', 'lru-cache'],
  splitting: true,
  target: 'node18',
  shims: true,
});
