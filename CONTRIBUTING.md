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
