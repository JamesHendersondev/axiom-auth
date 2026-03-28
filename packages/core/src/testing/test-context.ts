import {
  BackupCodeRepository,
  connect,
  type DatabaseInstance,
  KeyRepository,
  MfaRepository,
  UnitOfWork,
} from '@axiom/database';
import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { KeyService } from '../crypto/key.service';
import { TokenService } from '../crypto/token.service';
import { IoRedisAdapter } from '../infrastructure/redis/adapters/ioredis.adapter';
import { RedisService } from '../infrastructure/redis/services/redis.service';
import { MfaService } from '../security/mfa.service';
import { PasswordService } from '../security/password.service';
import { AuthService } from '../services/auth.service';
import { MagicLinkService } from '../services/magic-link.service';
import { SessionService } from '../services/session.service';

export class TestContext {
  public db: DatabaseInstance;
  public redis: RedisService;
  public authService: AuthService;
  public keyService: KeyService;
  public tokenService: TokenService;
  public passwordService: PasswordService;
  public uow: UnitOfWork;
  public sessionService: SessionService;
  public readonly tenantId: string;
  public readonly redisPrefix: string;
  private redisClient: Redis;
  public mfaService: MfaService;
  public magicLinkService: MagicLinkService;

  private constructor(tenantId: string, pepper: string) {
    this.tenantId = tenantId;
    this.redisPrefix = `test-${crypto.randomUUID()}`;
    this.db = connect(env.DATABASE_URL);
    this.redisClient = new Redis(env.REDIS_URL);
    this.redis = new RedisService(new IoRedisAdapter(this.redisClient), this.redisPrefix);

    this.uow = new UnitOfWork(this.tenantId, this.db);
    this.sessionService = new SessionService(this.uow);
    const keyRepo = new KeyRepository(this.db, this.uow);
    this.keyService = new KeyService(keyRepo, this.redis);
    this.tokenService = new TokenService(this.keyService);
    this.passwordService = new PasswordService(pepper);
    this.mfaService = new MfaService(
      new MfaRepository(this.db),
      new BackupCodeRepository(this.db),
      this.passwordService,
    );
    this.authService = new AuthService(
      this.uow,
      this.passwordService,
      this.tokenService,
      this.sessionService,
      this.mfaService,
      this.redis,
    );
    this.magicLinkService = new MagicLinkService(this.uow, this.redis);
  }

  static async create(tenantId = crypto.randomUUID(), pepper = 'test-pepper-secret-value-123456') {
    return new TestContext(tenantId, pepper);
  }

  async teardown() {
    await Promise.allSettled([this.redisClient.quit()]);
  }
}
