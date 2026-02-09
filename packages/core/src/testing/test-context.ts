import * as schema from '@axiom/database';
import { KeyRepository, UnitOfWork } from '@axiom/database';
import { env } from '@axiom/utils';
import { drizzle } from 'drizzle-orm/postgres-js';
import Redis from 'ioredis';
import postgres from 'postgres';
import { KeyService } from '../crypto/key.service';
import { TokenService } from '../crypto/token.service';
import { IoRedisAdapter } from '../infrastructure/redis/adapters/ioredis.adapter';
import { RedisService } from '../infrastructure/redis/services/redis.service';
import { PasswordService } from '../security/password.service';
import { AuthService } from '../services/auth.service';

export class TestContext {
  public db: any;
  public redis: RedisService;
  public authService: AuthService;
  public keyService: KeyService;
  public tokenService: TokenService;
  public passwordService: PasswordService;
  private sql: any;
  private redisClient: Redis;

  private constructor(tenantId: string, pepper: string) {
    this.sql = postgres(env.DATABASE_URL);
    this.db = drizzle(this.sql, { schema });
    this.redisClient = new Redis(env.REDIS_URL);
    this.redis = new RedisService(new IoRedisAdapter(this.redisClient), crypto.randomUUID());

    const uow = new UnitOfWork(this.db, tenantId);
    const keyRepo = new KeyRepository(this.db, uow);
    this.keyService = new KeyService(keyRepo, this.redis);
    this.tokenService = new TokenService(this.keyService);
    this.passwordService = new PasswordService(pepper);
    this.authService = new AuthService(uow, this.passwordService, this.tokenService);
  }

  static async create(tenantId = crypto.randomUUID(), pepper = 'test-pepper') {
    return new TestContext(tenantId, pepper);
  }

  async teardown() {
    await this.sql.end();
    await this.redis.quit();
  }
}
