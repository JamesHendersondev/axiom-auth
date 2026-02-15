import * as schema from '@axiom/database';
import { KeyRepository, UnitOfWork } from '@axiom/database';
import { env } from '@axiom/utils';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import Redis from 'ioredis';
import postgres from 'postgres';
import { KeyService } from '../crypto/key.service';
import { TokenService } from '../crypto/token.service';
import { IoRedisAdapter } from '../infrastructure/redis/adapters/ioredis.adapter';
import { RedisService } from '../infrastructure/redis/services/redis.service';
import { PasswordService } from '../security/password.service';
import { TotpService } from '../security/totp.service';
import { AuthService } from '../services/auth.service';
import { SessionService } from '../services/session.service';

export class TestContext {
  public db: PostgresJsDatabase<typeof schema>;
  public redis: RedisService;
  public authService: AuthService;
  public keyService: KeyService;
  public tokenService: TokenService;
  public passwordService: PasswordService;
  public uow: UnitOfWork;
  public sessionService: SessionService;
  public readonly tenantId: string;
  private sql: postgres.Sql;
  private redisClient: Redis;
  private totpService: TotpService;

  private constructor(tenantId: string, pepper: string) {
    this.tenantId = tenantId;
    this.sql = postgres(env.DATABASE_URL, { max: 10 });
    this.db = drizzle(this.sql, { schema });
    this.redisClient = new Redis(env.REDIS_URL);
    this.redis = new RedisService(
      new IoRedisAdapter(this.redisClient),
      `test-${crypto.randomUUID()}`,
    );

    this.uow = new UnitOfWork(this.db, this.tenantId);
    this.sessionService = new SessionService(this.uow);
    const keyRepo = new KeyRepository(this.db, this.uow);
    this.keyService = new KeyService(keyRepo, this.redis);
    this.tokenService = new TokenService(this.keyService);
    this.passwordService = new PasswordService(pepper);
    this.totpService = new TotpService(
      new schema.MfaRepository(this.db),
      new schema.BackupCodeRepository(this.db),
      this.passwordService,
    );
    this.authService = new AuthService(
      this.uow,
      this.passwordService,
      this.tokenService,
      this.sessionService,
      this.totpService,
    );
  }

  static async create(tenantId = crypto.randomUUID(), pepper = 'test-pepper-secret-value-123456') {
    return new TestContext(tenantId, pepper);
  }

  async teardown() {
    await Promise.allSettled([this.sql.end(), this.redisClient.quit()]);
  }
}
