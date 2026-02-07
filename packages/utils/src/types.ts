export type ApiResponse<T = unknown> =
  | {
      success: true;
      data: T;
      message: string;
      code: string;
      meta?: Record<string, unknown>;
    }
  | {
      success: false;
      error: string;
      message: string;
      traceId: string;
      issues?: unknown[];
    };
