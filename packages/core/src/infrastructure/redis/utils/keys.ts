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
  },
  auth: {
    session: (sessionId: string) => {
      return `auth:session:${sessionId}`;
    },
  },
  rateLimit: {
    session: (ip: string) => {
      return `auth:ratelimit:${ip}`;
    },
  },
} as const;
