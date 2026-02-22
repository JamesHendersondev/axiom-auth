import {
  AuthService,
  KeyService,
  MfaService,
  OauthStateService,
  PasswordService,
  RedisService,
  TokenService,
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
let mfaServiceInstance: MfaService | null = null;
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

const getMfaService = (db: DatabaseConnection, passwordService: PasswordService): MfaService => {
  if (!mfaServiceInstance) {
    const mfaRepository = new schema.MfaRepository(db);
    const backupCodeRepository = new BackupCodeRepository(db);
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
  const tokenService = getTokenService(connections.db, redisService);
  const passwordService = getPasswordService(config.authPepper);
  const uof = new UnitOfWork(connections.db, config.tenantId);
  const sessionService = new SessionService(uof);
  const cookieService = new CookieService();
  const clientService = new ClientService();
  const mfaService = getMfaService(connections.db, passwordService);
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
