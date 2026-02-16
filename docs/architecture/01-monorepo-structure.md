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
