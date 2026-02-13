# Architecture: Monorepo Structure & Governance

## 1. Overview

Axiom utilizes **Turborepo** to manage a high-performance monorepo. The structure is designed to enforce strict boundaries between the "Edge Runtime" (Cloudflare) and the "Node.js Runtime" (Control Plane/Tooling). We utilize **Dependency Cruiser** and **Biome** to programmatically enforce these boundaries.

## 2. Workspace Topology

The repository is divided into two primary workspace categories:

### `apps/*` (Deployable Units)

- **`apps/auth-edge`**:
  - **Runtime**: Cloudflare Workers (V8 Isolate).
  - **Constraints**: strictly forbids Node.js built-in modules (`fs`, `crypto`, `net`).
  - **Responsibility**: Public Authentication API (Login, Register, Token Verification).
- **`apps/control-plane`** (Planned):
  - **Runtime**: Node.js.
  - **Responsibility**: Heavy administrative tasks, background jobs.

### `packages/*` (Shared Logic)

- **`packages/core`**:
  - Pure business logic (Services). Platform-agnostic where possible.
  - Contains `AuthService`, `TokenService`, `KeyService`.
- **`packages/database`**:
  - Drizzle ORM schemas, migrations, and repositories.
  - Contains the `UnitOfWork` and `TenantScope` implementations.
- **`packages/utils`**:
  - Shared utilities, logging (`pino`), custom error classes (`ApiError`), and environment loaders.
- **`packages/config`**:
  - Shared constants (Enums, Configuration objects) to prevent magic strings.
