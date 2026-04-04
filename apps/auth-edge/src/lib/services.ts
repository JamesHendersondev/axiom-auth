import {
  AuthService,
  EmailVerificationService,
  EntitlementService,
  KeyService,
  MagicLinkService,
  MfaService,
  OauthStateService,
  PasswordService,
  RecoveryTokenService,
  RedisService,
  SessionService,
  StripeService,
  TokenService,
  UpstashAdapter,
} from '@axiom/core';
import {
  BackupCodeRepository,
  getDb,
  KeyRepository,
  MfaRepository,
  UnitOfWork,
} from '@axiom/database';
import { ClientService } from '@/lib/client.service';
import { CookieService } from '@/lib/cookie.service';
import type { Connections } from './infra';

let redisServiceInstance: RedisService | null = null;
let tokenServiceInstance: TokenService | null = null;
let mfaServiceInstance: MfaService | null = null;
let passwordServiceInstance: PasswordService | null = null;

export const clearServicesCache = () => {
  redisServiceInstance = null;
  tokenServiceInstance = null;
  mfaServiceInstance = null;
  passwordServiceInstance = null;
};

const getRedisService = (connections: Connections, prefix?: string): RedisService => {
  if (!redisServiceInstance) {
    redisServiceInstance = new RedisService(new UpstashAdapter(connections.redis), prefix);
  }
  return redisServiceInstance;
};

const getTokenService = (redisService: RedisService): TokenService => {
  if (!tokenServiceInstance) {
    const keyRepository = new KeyRepository(getDb());
    tokenServiceInstance = new TokenService(new KeyService(keyRepository, redisService));
  }
  return tokenServiceInstance;
};

const getPasswordService = (authPepper: string): PasswordService => {
  if (!passwordServiceInstance) {
    passwordServiceInstance = new PasswordService(authPepper);
  }
  return passwordServiceInstance;
};

const getMfaService = (passwordService: PasswordService): MfaService => {
  if (!mfaServiceInstance) {
    const mfaRepository = new MfaRepository(getDb());
    const backupCodeRepository = new BackupCodeRepository(getDb());
    mfaServiceInstance = new MfaService(mfaRepository, backupCodeRepository, passwordService);
  }
  return mfaServiceInstance;
};

export const createServices = (
  connections: Connections,
  config: { tenantId: string; authPepper: string; redisPrefix?: string },
) => {
  const redisService = getRedisService(connections, config.redisPrefix);
  const verificationService = new EmailVerificationService(redisService);
  const tokenService = getTokenService(redisService);
  const passwordService = getPasswordService(config.authPepper);
  const uof = new UnitOfWork(config.tenantId, getDb());
  const sessionService = new SessionService(uof);
  const cookieService = new CookieService();
  const clientService = new ClientService();
  const mfaService = getMfaService(passwordService);
  const oauthStateService = new OauthStateService(config.authPepper);
  const stripeService = new StripeService();
  const entitlementService = new EntitlementService(uof);
  const magicLinkService = new MagicLinkService(uof, redisService);
  const recoveryTokenService = new RecoveryTokenService(redisService);

  return {
    authService: new AuthService(
      uof,
      passwordService,
      tokenService,
      sessionService,
      mfaService,
      redisService,
      verificationService,
    ),
    redisService,
    tokenService,
    passwordService,
    uof,
    cookieService,
    clientService,
    mfaService,
    oauthStateService,
    stripeService,
    entitlementService,
    magicLinkService,
    recoveryTokenService,
    sessionService,
    verificationService,
  };
};
