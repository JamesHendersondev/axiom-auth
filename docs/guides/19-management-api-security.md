# Management API Security & High-Privilege Access

## 1. Overview

The Management API provides programmatic access to administrative functions, such as user searching, status updates (banning), and tenant configuration. Because these actions bypass standard RBAC, they are protected by a specialized security model distinct from standard user sessions.

## 2. Key Architecture

Axiom Management Keys utilize a "Secret-Hashed" storage pattern to ensure that even a full database dump does not compromise the raw keys.

- **Format:** `ax_mgmt_[64_CHAR_HEX_SECRET]`
- **Entropy:** 256-bit random data generated via `node:crypto`.
- **Storage Strategy:**
  1. The raw key is shown to the administrator **exactly once** upon creation.
  2. The system computes a **SHA-256 hash** of the raw key.
  3. Only the `keyHash` and a `keyPreview` (e.g., `ax_mgmt_********abcd`) are persisted in the `api_keys` table.

## 3. The Authority Bridge (Edge to Control Plane)

Administrative requests follow a multi-hop verification path:

1. **The Edge Gate:** The request hits `apps/auth-edge`. The worker extracts the `X-Axiom-API-Key` and computes its hash.
2. **Database Lookup:** A constant-time lookup is performed. If the hash matches, the request is authorized for the specific `tenantId`.
3. **gRPC Forwarding:** The Edge initiates a secure gRPC call to the `apps/control-plane`.
4. **Internal Auth:** The gRPC call includes a shared `INTERNAL_SERVICE_SECRET` in the metadata, ensuring the Control Plane only accepts traffic from our verified Edge workers.

## 4. Usage Requirements

To interact with management endpoints, clients must provide the following headers:

| Header            | Value         | Description              |
| :---------------- | :------------ | :----------------------- |
| `X-Axiom-API-Key` | `ax_mgmt_...` | The raw secret key.      |
| `X-Tenant-Id`     | `UUID`        | The target workspace ID. |

## 5. Security Best Practices

- **IP Whitelisting:** In production, management keys should be restricted to specific CIDR blocks (e.g., the customer's internal VPN).
- **Audit Logging:** Every action performed with a Management Key is automatically recorded in the ClickHouse audit log with the `actorType: 'API_KEY'`.
- **Rotation:** We recommend rotating management keys every 90 days or immediately upon suspected employee offboarding.
