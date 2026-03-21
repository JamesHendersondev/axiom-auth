# Communication Service (Email)

## 1. Overview

The Communication Service is Axiom's asynchronous engine for delivering emails. It is designed to be **provider-agnostic**, **event-driven**, and **highly resilient**. By decoupling email delivery from the main API via Redis Streams, we ensure that network latency or third-party outages never impact the core user experience.

## 2. Key Components

- **Email Worker (`apps/email-worker`)**: A standalone Node.js service that consumes events from the `stream:auth:events` Redis Stream.
- **Email Templates (`packages/email-templates`)**: A shared React-based package using @react-email/components to generate cross-client compatible HTML.
- **Email Providers (`packages/core`)**: Implementation of the Adapter Pattern (`IEmailProvider`) allowing us to swap between `Console` (dev) and `Resend` (prod) delivery methods.

## 3. Architecture & Data Flow

1. **Trigger**: An application (e.g., `auth-edge`) emits a domain event (e.g., `USER.REGISTERED`) to the Redis Stream.
2. **Consumption**: The Email Worker's `StreamConsumer` picks up the event.
3. **Handling**: The `EmailStreamHandler` identifies the event type and selects the corresponding React template.
4. **Rendering**: The template is rendered into a static HTML string using the shared `render` utility.
5. **Dispatch**: The completed HTML is handed to the active `IEmailProvider` implementation for delivery.

## 4. Implementation Details

- **Pattern**: **Adapter Pattern** for email vendors; **Competing Consumers** for the worker loop.
- **Library**: **React Email** for templating; **tsyringe** for Dependency Injection.
- **Resilience**: The worker implements a "Blocking Read" on Redis. If the provider fails, the worker logs the error and retries the process, ensuring "At Least Once" delivery.

## 5. How-To: Adding a New Email

### 1. Create the Template

Add a new `.tsx` file in `packages/email-templates/src/templates/`. Define your props and layout using React Email components. Export it from the package index.

### 2. Update the Handler

In `apps/email-worker/src/handlers/email-stream.handler.ts`, add a new case to the `switch` statement for your event. Create a private helper method to perform the rendering and call `this.provider.send()`.

### 3. Register the Event

Ensure the event name is added to the `AxiomEvent` enum in `@axiom/config`.

## 6. Configuration

The worker behavior is controlled via environment variables:

| Variable             | Description                     | Default   |
| :------------------- | :------------------------------ | :-------- |
| `EMAIL_PROVIDER`     | `console` or `resend`           | `console` |
| `RESEND_API_KEY`     | API Key for production delivery | N/A       |
| `DEFAULT_FROM_EMAIL` | The verified sender address     | N/A       |
