# @axiom/node

The official Node.js SDK for Axiom. High-performance, edge-native identity management with zero-latency token verification.

## Installation

```bash
pnpm add @axiom/node jose paseto
```

## Getting Started

```typescript
import { AxiomClient } from '@axiom/node';

const axiom = new AxiomClient({
  issuerUrl: 'https://auth.your-domain.com',
  tenantId: 'your-tenant-uuid',
  apiKey: 'ax_live_your_secret_key', // Optional: only for Management API
});
```

## Protecting Your Routes

### Express.js

```typescript
import express from 'express';
import { AxiomClient, createMiddleware } from '@axiom/node';

const app = express();
const axiom = new AxiomClient({
  /* config */
});
const auth = createMiddleware(axiom);

app.get('/dashboard', auth.express, (req, res) => {
  const user = req.auth;
  res.json({ message: `Welcome ${user.email}` });
});
```

### Fastify

```typescript
import Fastify from 'fastify';
import { AxiomClient, createMiddleware } from '@axiom/node';

const fastify = Fastify();
const axiom = new AxiomClient({
  /* config */
});
const auth = createMiddleware(axiom);

fastify.get('/dashboard', { preHandler: [auth.fastify] }, async (request, reply) => {
  return { user: request.auth };
});
```

## Management API (M2M)

```typescript
// List all users in your tenant
const users = await axiom.management.users.list();

// Get a specific user
const user = await axiom.management.users.get('user-uuid');

// Update user metadata
await axiom.management.users.update('user-uuid', {
  name: 'New Name',
});
```

## Features

- **Zero-Latency Verification**: PASETO v4 tokens are verified locally using cached JWKS.
- **Tree-Shakable**: Built with `tsup` to ensure minimal bundle size.
- **Type-Safe**: Full TypeScript support for user payloads, roles, and permissions.
- **Dual-Build**: Supports both ESM and CommonJS.
