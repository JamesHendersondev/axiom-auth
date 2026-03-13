import {
  AuthService,
  KeyService,
  MfaService,
  OauthStateService,
  PasswordService,
  RedisService,
  SessionService,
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
import type { Redis } from '@upstash/redis';
import { ClientService } from '@/lib/client.service';
import { CookieService } from '@/lib/cookie.service';
import type { Connections } from './infra';

let redisServiceInstance: RedisService | null = null;
let tokenServiceInstance: TokenService | null = null;
let mfaServiceInstance: MfaService | null = null;
let passwordServiceInstance: PasswordService | null = null;

const getRedisService = (redis: Redis): RedisService => {
  if (!redisServiceInstance) {
    redisServiceInstance = new RedisService(new UpstashAdapter(redis));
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

export interface ServiceConfig {
  tenantId: string;
  authPepper: string;
}

export const createServices = (connections: Connections, config: ServiceConfig) => {
  const redisService = getRedisService(connections.redis);
  const tokenService = getTokenService(redisService);
  const passwordService = getPasswordService(config.authPepper);
  const uof = new UnitOfWork(config.tenantId, getDb());
  const sessionService = new SessionService(uof);
  const cookieService = new CookieService();
  const clientService = new ClientService();
  const mfaService = getMfaService(passwordService);
  const oauthStateService = new OauthStateService(config.authPepper);

  return {
    authService: new AuthService(uof, passwordService, tokenService, sessionService, mfaService),
    redisService,
    tokenService,
    passwordService,
    uof,
    cookieService,
    clientService,
    mfaService,
    oauthStateService,
  };
};
