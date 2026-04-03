/**
 * Standardized mock for the Cloudflare ExecutionContext.
 * Used to satisfy OpenTelemetry Proxy requirements in Node.js tests.
 */
export const mockExecutionContext = {
  waitUntil: (promise: Promise<unknown>) => promise,
  passThroughOnException: () => {
    /* No-op for testing */
  },
  props: {},
};
