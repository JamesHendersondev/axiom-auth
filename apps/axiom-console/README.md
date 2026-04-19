# Axiom Console

The administrative "Command Center" for the Axiom IDaaS platform. This is a Next.js application built with the App Router, optimized for high-performance multi-tenant management.

## 🏗️ Architecture

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS 4
- **Output**: Standalone Mode (Docker Optimized)
- **Workspace Dependencies**:
  - `@axiom/utils`: Shared logic and error handling.
  - `@axiom/config`: System constants and enums.

## 🚀 Getting Started

To run the console in development mode, execute the following command from the **root** of the monorepo:

```bash
pnpm dev --filter @axiom/console
```

The app will be available at `http://localhost:3000`.

## 📦 Production Build

This application is configured for **Standalone Output**. When you run the build command, Next.js traces all internal dependencies (including workspace packages) and bundles them into a minimal server.

**Build Command:**

```bash
pnpm build --filter @axiom/console
```

**Verify Standalone Build:**

```bash
cd .next/standalone
node apps/axiom-console/server.js
```

## 🚦 Standards

- **Linting**: Managed by Biome at the root and ESLint locally.
- **Types**: Custom asset declarations are located in `src/types/assets.d.ts`.
- **Imports**: Use the `@/` alias for internal paths and `@axiom/*` for workspace packages.
