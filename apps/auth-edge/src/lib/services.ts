import {
  AuthService,
  KeyService,
  PasswordService,
  RedisService,
  TokenService,
  UpstashAdapter,
} from '@axiom/core';
import * as schema from '@axiom/database';
import { UnitOfWork } from '@axiom/database';
import type { Redis } from '@upstash/redis';
import type { Connections, DatabaseConnection } from './infra';

let redisServiceInstance: RedisService | null = null;
let tokenServiceInstance: TokenService | null = null;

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

const createPasswordService = (authPepper: string): PasswordService => {
  if (!authPepper) {
    throw new Error('AUTH_PEPPER is required');
  }
  return new PasswordService(authPepper);
};

const createUnitOfWork = (db: DatabaseConnection, tenantId: string): UnitOfWork => {
  return new UnitOfWork(db, tenantId);
};

const createAuthService = (
  uof: UnitOfWork,
  passwordService: PasswordService,
  tokenService: TokenService,
): AuthService => {
  return new AuthService(uof, passwordService, tokenService);
};

export interface ServiceConfig {
  tenantId: string;
  authPepper: string;
}

export const createServices = (connections: Connections, config: ServiceConfig) => {
  const redisService = getRedisService(connections.redis);
  const tokenService = getTokenService(connections.db, redisService);
  const passwordService = createPasswordService(config.authPepper);
  const uof = createUnitOfWork(connections.db, config.tenantId);

  return {
    authService: createAuthService(uof, passwordService, tokenService),
    redisService,
    tokenService,
    passwordService,
    uof,
  };
};

export const getAuthService = (connections: Connections, config: ServiceConfig): AuthService => {
  const otherServices = createServices(connections, config);

  return createAuthService(
    otherServices.uof,
    otherServices.passwordService,
    otherServices.tokenService,
  );
};
