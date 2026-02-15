import {
  AuthService,
  KeyService,
  PasswordService,
  RedisService,
  TokenService,
  TotpService,
  UpstashAdapter,
} from '@axiom/core';
import * as schema from '@axiom/database';
import { BackupCodeRepository, UnitOfWork } from '@axiom/database';
import type { Redis } from '@upstash/redis';
import { SessionService } from 'node_modules/@axiom/core/src/services/session.service';
import { ClientService } from '@/lib/client.service';
import { CookieService } from '@/lib/cookie.service';
import type { Connections, DatabaseConnection } from './infra';

let redisServiceInstance: RedisService | null = null;
let tokenServiceInstance: TokenService | null = null;
let mfaServiceInstance: TotpService | null = null;
let passwordServiceInstance: PasswordService | null = null;

const getRedisService = (redis: Redis): RedisService => {
  if (!redisServiceInstance) {
    redisServiceInstance = new RedisService(new UpstashAdapter(redis));
  }
  return redisServiceInstance;
};

const getTokenService = (db: DatabaseConnection, redisService: RedisService): TokenService => {
  if (!tokenServiceInstance) {
    const keyRepository = new schema.KeyRepository(db);
    const keyService = new KeyService(keyRepository, redisService);
    tokenServiceInstance = new TokenService(keyService);
  }
  return tokenServiceInstance;
};

const getPasswordService = (authPepper: string): PasswordService => {
  if (!passwordServiceInstance) {
    if (!authPepper) {
      throw new Error('AUTH_PEPPER is required');
    }
    passwordServiceInstance = new PasswordService(authPepper);
  }
  return passwordServiceInstance;
};

const getMfaService = (db: DatabaseConnection, passwordService: PasswordService): TotpService => {
  if (!mfaServiceInstance) {
    const mfaRepository = new schema.MfaRepository(db);
    const backupCodeRepository = new BackupCodeRepository(db);
    mfaServiceInstance = new TotpService(mfaRepository, backupCodeRepository, passwordService);
  }
  return mfaServiceInstance;
};

export interface ServiceConfig {
  tenantId: string;
  authPepper: string;
}

export const createServices = (connections: Connections, config: ServiceConfig) => {
  const redisService = getRedisService(connections.redis);
  const tokenService = getTokenService(connections.db, redisService);
  const passwordService = getPasswordService(config.authPepper);
  const uof = new UnitOfWork(connections.db, config.tenantId);
  const sessionService = new SessionService(uof);
  const cookieService = new CookieService();
  const clientService = new ClientService();
  const totpService = getMfaService(connections.db, passwordService);

  return {
    authService: new AuthService(uof, passwordService, tokenService, sessionService, totpService),
    redisService,
    tokenService,
    passwordService,
    uof,
    cookieService,
    clientService,
    totpService,
  };
};
