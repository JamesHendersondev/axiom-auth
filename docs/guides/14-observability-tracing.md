# Observability & Distributed Tracing

## 1. Overview

Axiom uses **OpenTelemetry (OTel)** to provide deep visibility into request lifecycles across our distributed architecture. Unlike traditional logs, our tracing pipeline stitches together events from the **Cloudflare Edge**, the **Node.js Control Plane**, and our **Persistence Layer (Postgres/Redis)** into a single, cohesive timeline called a **Trace**.

The core goal is to solve the "Causality Problem": knowing exactly which component caused a delay or an error in a multi-hop request.

## 2. Key Components

- **Edge Instrumentation**: Uses `@microlabs/otel-cf-workers` to start traces at the network perimeter.
- **Control Plane SDK**: Uses `@opentelemetry/sdk-node` to continue traces and instrument internal logic.
- **OTLP Exporter**: The standard protocol used to "ship" telemetry data to backends like Honeycomb, Jaeger, or Axiom.ai.
- **Context Propagation**: Uses the W3C `traceparent` header to pass the Trace ID between services.

## 3. Architecture & Data Flow

1. **Initialization**: A request hits the Edge. The OTel wrapper generates a **Trace ID**.
2. **Propagation**: When the Edge calls the Control Plane via `fetch`, it automatically attaches the `traceparent` header (e.g., `00-4bf92...`).
3. **Extraction**: The Control Plane SDK extracts this header and starts a "Child Span," ensuring all backend work is linked to the original Edge request.
4. **Persistence Tracking**: The `pg` and `ioredis` drivers are instrumented to record SQL queries and cache commands as granular spans.
5. **Export**: Telemetry data is buffered and sent via OTLP/HTTP to the configured observability backend.

## 4. Implementation Details

### Edge Configuration (`apps/auth-edge/src/index.ts`)

The Edge is wrapped using the `instrument` higher-order function. It captures:

- HTTP Method and Path.
- Cloudflare-specific metadata (Colocation, Ray ID).
- Response status codes.

### Control Plane SDK (`apps/control-plane/src/otel.ts`)

The Node.js SDK boots _before_ the application logic to ensure "Monkey Patching" of database drivers.

- **Postgres**: `enhancedDatabaseReporting` is enabled to capture SQL statements (with sensitive values masked).
- **Graceful Shutdown**: Listeners for `SIGTERM` ensure that in-flight traces are flushed before the process exits.

### Metrics & Security

Aggregate system health is exposed via a Prometheus-compatible endpoint at `/metrics`.

- **Security**: Access requires a shared secret in the `X-Metrics-Token` header.
- **Protection**: Comparison is performed using `crypto.timingSafeEqual` to prevent timing-based side-channel attacks.

## 5. How to Debug with Traces

When a performance issue is reported:

1. **Find the Trace ID**: Look for the `X-Trace-Id` header in the API response or the user's logs.
2. **Open the Waterfall**: Search for this ID in your observability dashboard (e.g., Honeycomb).
3. **Analyze the Gaps**:
   - Large gaps between spans usually indicate **Network Latency**.
   - Long database spans indicate **Missing Indexes** or **Lock Contention**.
   - Red spans indicate **Unhandled Exceptions** with attached stack traces.
