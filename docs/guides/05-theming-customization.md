# Universal Login UI (SSR Renderer)

## 1. Overview

The Universal Login UI is Axiom's Edge-native rendering engine designed to serve human-facing authentication pages with zero latency. By utilizing Server-Side Rendering (SSR) directly within Cloudflare Workers, it bypasses the "loading spinner" phase common in client-side applications.

This component provides a centralized, ultra-secure boundary for sensitive credential entry while allowing for dynamic, multi-tenant white-labeling. It ensures that every tenant's login experience is branded and performant, regardless of the user's device or network conditions.

## 2. Key Components

- **`BaseLayout`**: The master JSX template that provides the standard HTML5 document shell, metadata, and the injection point for dynamic CSS variables.
- **`loadTenantTheme` Middleware**: A specialized interceptor that resolves the `tenantId`, fetches branding metadata (colors, logos) from the repository, and populates the request context.
- **`LoginPage` / `RegisterPage`**: Functional JSX components that define the structure of the authentication forms using standard HTML `<form>` elements.
- **`uiRouter`**: A dedicated Hono router instance that applies specialized security headers (CSP) and manages the routing for all human-facing GET requests.

## 3. Architecture & Data Flow

1. **Input**: A user navigates to `/login` or `/register`. The request carries a Tenant identifier (provided via the `X-Tenant-Id` header or resolved via custom domain).
2. **Process**:
   - The `loadTenantTheme` middleware executes, querying the `TenantRepository` for branding configuration.
   - The `uiRouter` identifies the requested page and invokes the corresponding JSX component.
   - The component wraps its content in the `BaseLayout`, which injects the theme data into a `:root` CSS block.
3. **Storage**: Branding configuration (Primary Color, Logo URL, Company Name) is persisted in the `tenants` table in PostgreSQL and cached in Redis for high-speed Edge access.
4. **Output**: A fully formed `text/html` document is streamed to the browser, allowing for near-instant "Time to Interactive."

## 4. Implementation Details

- **Pattern**: **Server-Side Rendering (SSR)** at the Edge; **Progressive Enhancement** via standard HTML `<form>` POST actions.
- **Theming Strategy**: Dynamic injection of **CSS Custom Properties (Variables)**. This allows a single CSS architecture to support infinite tenant variations without generating unique stylesheets.
- **Library**: **Hono JSX** for declarative UI construction; **Hono Secure Headers** for granular security policy enforcement.
- **Testing**: **Visual Snapshot Testing** via Vitest to ensure HTML structural integrity across refactors.

## 5. Security Considerations

- **Threat Model**:
  - **Clickjacking**: An attacker attempting to embed the Axiom login page in an invisible iframe to capture keystrokes.
  - **Cross-Site Scripting (XSS)**: Malicious scripts injected via tenant-controlled branding data (e.g., a "Company Name" containing a `<script>` tag).
- **Mitigation**:
  - **Content Security Policy (CSP)**: We enforce `frame-ancestors: 'none'` to block all framing attempts and `script-src: 'self'` to prevent external script execution.
  - **Automatic Escaping**: Hono's JSX engine automatically escapes all dynamic strings, ensuring that tenant-provided data is always treated as plain text, never as executable code.
  - **Secure Cookies**: All session-related cookies issued after form submission utilize the `__Host-` prefix, `HttpOnly`, and `SameSite=Lax` attributes.
