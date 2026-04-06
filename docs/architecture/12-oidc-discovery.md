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

## 4. Implementation Details

- **RFC Compliance**: We strictly adhere to the snake_case naming conventions required by the OIDC and OAuth 2.0 specifications.
- **Protocol Consistency**: Both the OIDC and OAuth 2.0 metadata endpoints serve the same configuration object to ensure Axiom behaves consistently regardless of the client's preferred protocol.
- **Modern Crypto**: We explicitly advertise support for `EdDSA` (Ed25519) in the `id_token_signing_alg_values_supported` field, signaling our use of modern elliptic curve cryptography.

## 5. Security Considerations

- **Public Availability**: Discovery documents contain no secrets; they are intended to be public.
- **CORS Strategy**: While our API routes (`/v1/*`) are strictly locked to tenant domains, the discovery routes are globally accessible to allow browser-based OIDC clients (like `oidc-client-ts`) to auto-configure without proxying.
- **Caching**: We utilize `stale-while-revalidate` cache headers to ensure the discovery document is served with sub-millisecond latency from the global Cloudflare CDN.
