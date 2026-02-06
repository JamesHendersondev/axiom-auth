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
