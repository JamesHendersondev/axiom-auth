# Architecture: Webhook Dispatcher System

## 1. Overview

The Webhook Dispatcher is a resilient, asynchronous service responsible for delivering system events (e.g., `USER.REGISTERED`) to external tenant-defined URLs. It ensures "At Least Once" delivery through a robust retry mechanism and protects data integrity using cryptographic signatures.

## 2. Key Components

- **Webhook Worker (`apps/webhook-worker`)**: The standalone Node.js runtime that consumes the event stream.
- **Webhook Repository**: Manages the `tenant_webhooks` table and performs JSONB containment queries to find event subscribers.
- **Webhook Signer Service**: Computes HMAC-SHA256 signatures to allow recipients to verify the sender.
- **Webhook Dispatcher Service**: Manages the HTTP lifecycle, including exponential backoff and retry logic.

## 3. Architecture & Data Flow

1. **Trigger**: An internal service emits an event to the `stream:auth:events` Redis Stream.
2. **Consumption**: The Webhook Worker pulls the event from the stream.
3. **Lookup**: The `WebhookStreamHandler` queries the database for all webhooks registered by the `tenantId` that are subscribed to that specific `eventName`.
4. **Signing**: For each target, the `WebhookSignerService` generates a signature using the tenant's unique secret.
5. **Delivery**: The `WebhookDispatcher` sends an HTTP POST. If the recipient returns a non-2xx status or the network fails, it retries up to 5 times with increasing delays.

## 4. Implementation Details

- **Pattern**: Transactional Outbox (at the source) + Competing Consumers (at the worker).
- **Security**: HMAC-SHA256 with timestamp-prefixed payloads to prevent replay attacks.
- **Resilience**: Exponential backoff formula: $1000ms \times 2^{attempt}$.

## 5. Security Considerations

- **Secret Management**: Webhook secrets are stored in the database. They should be treated as sensitive as passwords.
- **SSRF Protection**: The Dispatcher should eventually be restricted to only call public IP addresses to prevent Server-Side Request Forgery against internal infrastructure.
