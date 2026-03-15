# Tenant & Workspace Lifecycle

## 1. Overview

Axiom is a multi-tenant platform where every resource is owned by a `Tenant`. This document outlines the lifecycle of a tenant and the administrative operations managed by the Control Plane.

## 2. Creation Flow (Onboarding)

Tenants are created via the `CreateTenantCommand`. This is an atomic operation that ensures a workspace is ready for use immediately.

1.  **Command:** `CreateTenantCommand(name, slug)`
2.  **Validation:** The system enforces slug uniqueness at the database level.
3.  **Persistence:** A new record is inserted into the `tenants` table.
4.  **Event:** A `TENANT.CREATED` event is queued in the Outbox. This triggers downstream flows like:
    - Creating default RBAC roles.
    - Sending a "Welcome" email to the owner.
    - Provisioning initial usage quotas.

## 3. Branding & Customization

Tenants can customize their login experience via the `UpdateTenantBrandingCommand`.

- **Storage:** Branding data (colors, logo URLs) is stored in a `JSONB` column named `theme`.
- **Cache Invalidation:** Because the Edge runtime (Cloudflare) caches branding data in Redis for performance, the Control Plane emits a `TENANT.BRANDING_UPDATED` event.
- **The "Poke" Pattern:** The Outbox Processor listens for this event and executes a `DEL tenant:config:{id}` in Redis, forcing the Edge to fetch the fresh branding on the next request.

## 4. Custom Domain Verification

To use a custom domain (e.g., `auth.acme.com`), tenants must prove ownership via DNS.

1.  **Token Generation:** Axiom provides a token: `axiom-verification=[UNIQUE_TOKEN]`.
2.  **DNS Requirement:** The tenant must add this as a `TXT` record on their root domain.
3.  **Verification Logic:** The `DomainVerificationService` performs an asynchronous DNS lookup using the `node:dns` module.
4.  **Result:** If the record is found, the domain status is updated to `verified`, allowing traffic to be routed.
