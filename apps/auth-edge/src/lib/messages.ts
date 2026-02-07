/** biome-ignore-all lint/style/useNamingConvention: It's okay to use in here. */

export const MESSAGES = {
  AUTH: {
    REGISTER_SUCCESS: {
      status: 201,
      message: 'User registered successfully',
      code: 'USER_REGISTERED',
    },
    LOGIN_SUCCESS: {
      status: 200,
      message: 'Login successful',
      code: 'LOGIN_SUCCESS',
    },
  },
  SYSTEM: {
    INTERNAL_ERROR: {
      status: 500,
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
    },
    SERVICE_UNAVAILABLE: {
      status: 503,
      message: 'Service is temporarily unavailable',
      code: 'SERVICE_UNAVAILABLE',
    },
    BAD_GATEWAY: {
      status: 502,
      message: 'Bad gateway',
      code: 'BAD_GATEWAY',
    },
    TIMEOUT: {
      status: 504,
      message: 'Request timed out',
      code: 'TIMEOUT',
    },
    RATE_LIMIT_EXCEEDED: {
      status: 429,
      message: 'Too many requests, please try again later',
      code: 'RATE_LIMIT_EXCEEDED',
    },
  },
} as const;

type Messages = typeof MESSAGES;

export type MessageType = {
  [Category in keyof Messages]: Messages[Category][keyof Messages[Category]];
}[keyof Messages];
