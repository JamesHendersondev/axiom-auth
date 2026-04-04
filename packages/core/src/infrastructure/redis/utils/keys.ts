export const CacheKeys = {
  kms: {
    root: () => 'kms',
    privateKey: (kid: string) => `kms:private:${kid}`,
    activePrivateKey: () => 'kms:private:active',
    publicKey: (kid: string) => `kms:public:${kid}`,
    jwks: () => 'kms:jwks',
    rotationLock: () => 'kms:rotation:lock',
  },
  auth: {
    session: (sessionId: string) => `auth:session:${sessionId}`,
    emailAttempts: (email: string) => `auth:attempts:${email}`,
    emailLockout: (email: string) => `auth:lockout:${email}`,
    magicLink: (token: string) => `auth:magic:${token}`,
    recovery: (token: string) => `auth:recovery:${token}`,
    emailVerification: (token: string) => `auth:verify:${token}`,
  },
  rateLimit: {
    ip: (ip: string) => `auth:ratelimit:${ip}`,
  },
} as const;
