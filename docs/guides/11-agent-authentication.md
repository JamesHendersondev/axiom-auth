# Agent Authentication (Machine-to-Machine)

## 1. Overview

Axiom provides a dedicated authentication flow for non-human actors, such as AI agents, background workers, and microservices. Unlike human users who utilize cookies and MFA, agents use high-entropy **Client Secrets** to obtain short-lived, cryptographically scoped **Access Tokens**.

This implementation follows the **OAuth 2.1 Client Credentials Grant** specification.

## 2. The Handshake (Obtaining a Token)

To authenticate, an agent must perform a POST request to the token endpoint.

- **Endpoint**: `POST /v1/auth/token`
- **Headers**:
  - `X-Tenant-Id`: The UUID of the workspace the agent belongs to.
  - `Content-Type`: `application/json`

### Request Body

```json
{
  "grant_type": "client_credentials",
  "client_id": "ax_client_...",
  "client_secret": "ax_secret_..."
}
```

### Response

```json
{
  "success": true,
  "data": {
    "access_token": "v4.public.eyJzdWIiOiI...",
    "token_type": "Bearer",
    "expires_in": 3600
  },
  "message": "Access token issued successfully",
  "code": "TOKEN_ISSUED"
}
```

## 3. Capability-Based Security (Scopes)

Axiom agents operate on a **Capability-Based Security** model. Permissions are not determined by a "Role" but by a list of **Scopes** baked directly into the signed PASETO token.

### Available Scopes

Agents can be restricted to specific actions. Common scopes include:

- `org:read`: View organization metadata.
- `member:read`: List organization members.
- `audit:read`: Access historical audit logs.

If an agent attempts an action not explicitly listed in its `scopes` array, the Axiom Edge will reject the request with a `403 Forbidden` status.

## 4. Security Best Practices

- **Secret Storage**: Treat `client_secret` values with the same sensitivity as passwords. Use environment variables or a dedicated Secret Manager (like AWS Secrets Manager or Cloudflare Secrets).
- **Token Lifecycle**: Access tokens are valid for **1 hour**. Agents should implement logic to refresh the token only when it expires to minimize handshake overhead.
- **Least Privilege**: Only assign the minimum required scopes to an agent. If an agent only needs to read logs, do not grant it `org:update` permissions.
