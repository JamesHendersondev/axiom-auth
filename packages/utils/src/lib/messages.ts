/** biome-ignore-all lint/style/useNamingConvention: Using this naming convention intentionally for constant keys. */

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
    REFRESH_SUCCESS: {
      status: 200,
      message: 'Access and refresh tokens rotated successfully',
      code: 'REFRESH_SUCCESS',
    },
    TOKEN_ISSUED: {
      status: 200,
      message: 'Access token issued successfully',
      code: 'TOKEN_ISSUED',
    },
    LOGOUT_SUCCESS: {
      status: 200,
      message: 'Logout successful',
      code: 'LOGOUT_SUCCESS',
    },
    MAGIC_LINK_SENT: {
      status: 200,
      message: 'If an account exists with this email, a magic link has been sent to your inbox.',
      code: 'MAGIC_LINK_SENT',
    },
    RECOVERY_EMAIL_SENT: {
      status: 200,
      message: 'If an account exists with this email, a recovery link has been sent to your inbox.',
      code: 'RECOVERY_EMAIL_SENT',
    },
    VERIFICATION_REQUIRED: {
      status: 403,
      message: 'Email verification is required to perform this action.',
      code: 'VERIFICATION_REQUIRED',
    },
    BREACHED_PASSWORD: {
      status: 400,
      message:
        'This password has been found in a public data breach. Please choose a different, more secure password',
      code: 'BREACHED_PASSWORD',
    },
    AUTH_HEADER_MISSING: {
      status: 401,
      message: 'Authorization header is missing',
      code: 'AUTH_HEADER_MISSING',
    },
    USER_ALREADY_EXISTS: {
      status: 409,
      message: 'User already exists',
      code: 'USER_ALREADY_EXISTS',
    },
    INVALID_CREDENTIALS: {
      status: 401,
      message: 'Invalid credentials',
      code: 'INVALID_CREDENTIALS',
    },
    INVALID_SESSION: {
      status: 401,
      message: 'Session is invalid or expired',
      code: 'INVALID_SESSION',
    },
    SESSION_HIJACKED: {
      status: 403,
      message: 'Session hijacking detected. Session revoked.',
      code: 'SESSION_HIJACKED',
    },
    USER_NOT_FOUND: { status: 404, message: 'User not found', code: 'USER_NOT_FOUND' },
    MFA_REQUIRED: {
      status: 401,
      message: 'Multi-factor authentication is required',
      code: 'MFA_REQUIRED',
    },
  },

  MFA: {
    SETUP_SUCCESS: {
      status: 200,
      message: 'Multi-factor authentication (MFA) setup completed successfully',
      code: 'SETUP_SUCCESS',
    },
    TOTP_ENABLED: {
      status: 200,
      message: 'TOTP-based MFA has been activated successfully',
      code: 'TOTP_ENABLED',
    },
    ALREADY_ENABLED: {
      status: 409,
      message: 'MFA is already enabled for this user',
      code: 'ALREADY_ENABLED',
    },
    INVALID_CODE: {
      status: 401,
      message: 'The provided MFA code is invalid',
      code: 'INVALID_CODE',
    },
    VERIFICATION_FAILED: {
      status: 401,
      message: 'MFA verification failed',
      code: 'VERIFICATION_FAILED',
    },
    NO_PENDING_FACTOR: {
      status: 400,
      message: 'No pending MFA factor found for verification',
      code: 'NO_PENDING_FACTOR',
    },
  },

  BILLING: {
    PORTAL_SESSION_CREATED: {
      status: 200,
      message: 'Billing management session initialized successfully',
      code: 'BILLING_PORTAL_READY',
    },
    CHECKOUT_SESSION_CREATED: {
      status: 201,
      message: 'Checkout session created successfully',
      code: 'CHECKOUT_READY',
    },
    WEBHOOK_RECEIVED: {
      status: 200,
      message: 'Billing event processed successfully',
      code: 'BILLING_EVENT_PROCESSED',
    },
  },

  SYSTEM: {
    SUCCESS: {
      status: 200,
      message: 'Operation completed successfully',
      code: 'SUCCESS',
    },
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
      message: 'Too many requests',
      code: 'RATE_LIMIT_EXCEEDED',
    },
    INVALID_REQUEST_HEADERS: {
      status: 400,
      message: 'Invalid request headers',
      code: 'INVALID_REQUEST_HEADERS',
    },
    INVALID_REQUEST_BODY: {
      status: 400,
      message: 'Invalid request body',
      code: 'INVALID_REQUEST_BODY',
    },
    FOREIGN_KEY_VIOLATION: {
      status: 409,
      message: 'Foreign key constraint violation',
      code: 'FOREIGN_KEY_VIOLATION',
    },
    STRIPE_INVALID_SIGNATURE: {
      status: 400,
      message: 'Invalid Stripe signature header',
      code: 'STRIPE_INVALID_SIGNATURE',
    },
    STRIPE_PORTAL_SESSION_FAILED: {
      status: 500,
      message: 'Failed to create Stripe portal session',
      code: 'STRIPE_PORTAL_SESSION_FAILED',
    },
  },

  JWKS: {
    FETCH_SUCCESS: {
      status: 200,
      message: 'JWKS fetched successfully',
      code: 'JWKS_FETCH_SUCCESS',
    },
    FETCH_FAILED: {
      status: 500,
      message: 'Failed to fetch JWKS',
      code: 'JWKS_FETCH_FAILED',
    },
  },

  ORG: {
    CREATED: {
      status: 201,
      message: 'Organization created successfully',
      code: 'ORG_CREATED',
    },
    ROLE_NOT_FOUND: {
      status: 500,
      message: 'Required system role not found for this tenant',
      code: 'ROLE_NOT_FOUND',
    },
    NOT_FOUND: {
      status: 404,
      message: 'Organization not found',
      code: 'ORG_NOT_FOUND',
    },
  },

  TENANT: {
    NOT_FOUND: {
      status: 404,
      message: 'Tenant not found',
      code: 'TENANT_NOT_FOUND',
    },
  },
} as const;

type Messages = typeof MESSAGES;
type Category = keyof Messages;

export type MessageKey = {
  [C in Category]: {
    [K in keyof Messages[C]]: `${C}.${K & string}`;
  }[keyof Messages[C]];
}[Category];

type CategoryCodes = {
  [C in Category]: Messages[C][keyof Messages[C]];
}[Category];

export const getMessage = <K extends MessageKey>(key: K): CategoryCodes => {
  const [category, messageKey] = key.split('.') as [Category, keyof Messages[Category]];
  return MESSAGES[category][messageKey] as CategoryCodes;
};
