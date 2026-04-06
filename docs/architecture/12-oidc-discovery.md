# Architecture: OIDC Discovery & Metadata

## 1. Overview

Axiom implements the **OpenID Connect Discovery 1.0** and **OAuth 2.0 Authorization Server Metadata (RFC 8414)** specifications. These standards allow third-party applications and libraries to automatically configure their integration with Axiom by reading a standardized JSON document from a "Well-Known" location.

## 2. Key Components

- **`OIDC_METADATA`**: A central, static configuration object in `packages/config` that serves as the source of truth for Axiom's public capabilities.
- **Discovery Endpoints**: Two standardized paths on the Edge (`auth-edge`) that serve the metadata JSON.
- **Permissive CORS Policy**: A specialized middleware that allows cross-origin access to discovery documents.

## 3. Architecture & Data Flow

1. **Request**: A client (e.g., an SPA or a backend library) sends a `GET` request to `/.well-known/openid-configuration`.
2. **CORS Handling**: The Edge worker identifies the `.well-known` path and applies a permissive CORS policy (`Access-Control-Allow-Origin: *`).
3. **Response**: The worker returns the `OIDC_METADATA` object with a `Content-Type: application/json` and long-lived cache headers.
