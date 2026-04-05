import { S3Client } from '@aws-sdk/client-s3';
import {
  BackupCodeRepository,
  connect,
  type DatabaseInstance,
  KeyRepository,
  MfaRepository,
  UnitOfWork,
} from '@axiom/database';
import { env } from '@axiom/utils/env';
import { S3StorageService } from '../infrastructure/storage/s3-storage.service';
import { KeyService } from '../crypto/key.service';
import { TokenService } from '../crypto/token.service';
import { IoRedisAdapter } from '../infrastructure/redis/adapters/ioredis.adapter';
import { RedisService } from '../infrastructure/redis/services/redis.service';
import { MfaService } from '../security/mfa.service';
import { PasswordService } from '../security/password.service';
import { AuthService } from '../services/auth.service';
import { EmailVerificationService } from '../services/email-verification.service';
import { MagicLinkService } from '../services/magic-link.service';
import { RecoveryTokenService } from '../services/recovery-token.service';
import { SessionService } from '../services/session.service';
import { getSharedRedis } from '../testing';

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
  public mfaService: MfaService;
  public magicLinkService: MagicLinkService;
  public recoveryTokenService: RecoveryTokenService;
  public verificationService: EmailVerificationService;
  public storageService: S3StorageService;

  private constructor(tenantId: string, pepper: string) {
    this.tenantId = tenantId;
    this.redisPrefix = `test-${crypto.randomUUID()}`;
    this.db = connect(env.DATABASE_URL);

    this.redis = new RedisService(new IoRedisAdapter(getSharedRedis()), this.redisPrefix);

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
    this.verificationService = new EmailVerificationService(this.redis);
    this.authService = new AuthService(
      this.uow,
      this.passwordService,
      this.tokenService,
      this.sessionService,
      this.mfaService,
      this.redis,
      this.verificationService,
    );
    this.magicLinkService = new MagicLinkService(this.uow, this.redis);
    this.recoveryTokenService = new RecoveryTokenService(this.redis);

    this.storageService = new S3StorageService(
      new S3Client({
        region: 'us-east-1',
        credentials: {
          accessKeyId: 'test-key',
          secretAccessKey: 'test-secret',
        },
      }),
      'test-bucket',
    );
  }

  static async create(tenantId = crypto.randomUUID(), pepper = 'test-pepper-secret-value-123456') {
    return new TestContext(tenantId, pepper);
  }

  async teardown() {
    // Shared Redis is used, no need to quit here.
    // The global setup/teardown will handle the final disconnect.
  }
}
