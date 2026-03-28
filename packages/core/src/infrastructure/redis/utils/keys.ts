export const CacheKeys = {
  kms: {
    root: () => {
      return 'kms';
    },
    privateKey: (kid: string) => {
      return `kms:private:${kid}`;
    },
    activePrivateKey: () => {
      return 'kms:private:active';
    },
    publicKey: (kid: string) => {
      return `kms:public:${kid}`;
    },
    jwks: () => {
      return 'kms:jwks';
    },
    rotationLock: () => 'kms:rotation:lock',
  },
  auth: {
    session: (sessionId: string) => {
      return `auth:session:${sessionId}`;
    },
    emailAttempts: (email: string) => {
      return `auth:attempts:${email}`;
    },
    emailLockout: (email: string) => {
      return `auth:lockout:${email}`;
    },
    magicLink: (token: string) => {
      return `auth:magic:${token}`;
    },
  },
  rateLimit: {
    ip: (ip: string) => {
      return `auth:ratelimit:${ip}`;
    },
  },
} as const;
