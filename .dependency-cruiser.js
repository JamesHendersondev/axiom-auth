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
