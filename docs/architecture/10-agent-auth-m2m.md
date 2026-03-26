# Architecture: Agent-First Auth & M2M

## 1. Design Philosophy

In a modern ecosystem, AI agents are first-class citizens. Our architecture treats them as distinct identities (`agents` table) rather than service accounts tied to a specific human user. This ensures that if a human leaves an organization, the autonomous processes they created can continue to function securely.

## 2. Data Model

We utilize a split model for machine identities:

- **`agents`**: Stores the identity metadata (Name, Creator, Tenant).
- **`agent_keys`**: Stores the credentials. We support multiple keys per agent to enable **Zero-Downtime Key Rotation**.

## 3. Cryptographic Implementation

### Secret Hashing

We do not store raw client secrets. Every secret is hashed using **Argon2id** (via `hash-wasm` on the Edge). This ensures that a database compromise does not lead to a total system takeover.

### Token Claims

Agent tokens are **PASETO v4 (Public)**. They differ from human tokens in their claim structure:

- `isAgent: true`: Explicit flag for middleware branching.
- `scopes: string[]`: The list of authorized capabilities.
- `sub`: The UUID of the Agent, not a User.

## 4. Authorization Branching (Polymorphic RBAC)

Our `requirePermission` middleware is polymorphic. It detects the `isAgent` flag:

1. **Humans**: Authorization is checked against `orgPermissions` (Role-based).
2. **Agents**: Authorization is checked against `scopes` (Capability-based).

This allows us to use the same middleware to protect routes regardless of whether the caller is a human or a machine.
