import { mfaFactors, type sessions, type UnitOfWork, type users } from '@axiom/database';
import { ApiError, generateFingerprint } from '@axiom/utils';
import { and, eq } from 'drizzle-orm';
import type { TokenService } from '../crypto/token.service';
import type { PasswordService } from '../security/password.service';
import type { SessionService } from './session.service';

interface RegisterSchema {
  email: string;
  password: string;
  name?: string | undefined;
  tenantId: string;
}

interface LoginInput {
  email: string;
  password: string;
  tenantId: string;
  ip: string;
  userAgent: string;
}

interface PostgresError {
  code?: string;
  cause?: {
    code?: string;
  };
}

export type LoginResult =
  | {
      status: 'SUCCESS';
      user: typeof users.$inferSelect;
      accessToken: string;
      refreshToken: string;
      session: typeof sessions.$inferSelect;
    }
  | {
      status: 'MFA_REQUIRED';
      mfaToken: string;
    };

const EMAIL_PROVIDER = 'email';

export class AuthService {
  constructor(
    private readonly unitOfWork: UnitOfWork,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
    private readonly sessionService: SessionService,
  ) {}

  async register(data: RegisterSchema): Promise<typeof users.$inferSelect> {
    const email = data.email.toLowerCase().trim();

    try {
      return await this.unitOfWork.execute(async (scope) => {
        const existingUser = await scope.findUserByEmail(email);
        if (existingUser) throw new ApiError('AUTH.USER_ALREADY_EXISTS');

        const passwordHash = await this.passwordService.hash(data.password);

        const [user] = await scope.createUser({
          email,
          name: data.name,
        });

        await scope.createIdentity(user.id, EMAIL_PROVIDER, email, {
          passwordHash,
        });

        scope.queueEvent('USER.REGISTERED', {
          userId: user.id,
          email: user.email,
          tenantId: data.tenantId,
          name: user.name,
        });

        return user;
      });
    } catch (err) {
      const errorString = String(err);
      const pgError = err as PostgresError;
      const errorCode = pgError?.code || pgError?.cause?.code;

      if (
        errorCode === '23505' ||
        errorString.includes('23505') ||
        errorString.toLowerCase().includes('unique constraint')
      ) {
        throw new ApiError('AUTH.USER_ALREADY_EXISTS');
      }
      throw err;
    }
  }

  async login(data: LoginInput): Promise<LoginResult> {
    const email = data.email.toLowerCase().trim();

    return this.unitOfWork.execute(async (scope) => {
      let userExists = false;

      const user = await scope.findUserByEmail(email);

      const identityRecord = user?.identities.find(
        (id) => id.provider === EMAIL_PROVIDER && id.providerId === email,
      );

      if (user && identityRecord) {
        userExists = true;
      }

      const hashToVerify =
        userExists && identityRecord?.passwordHash
          ? identityRecord.passwordHash
          : this.passwordService.dummyHash;

      const isValid = await this.passwordService.verify(hashToVerify, data.password);

      if (!userExists || !isValid || !user || !identityRecord) {
        throw new ApiError('AUTH.INVALID_CREDENTIALS');
      }

      const activeFactor = await scope.db.query.mfaFactors.findFirst({
        where: and(eq(mfaFactors.userId, user.id), eq(mfaFactors.status, 'active')),
      });

      if (activeFactor) {
        const mfaToken = await this.tokenService.signMfaPendingToken(user.id, user.tenantId);
        return {
          status: 'MFA_REQUIRED',
          mfaToken,
        };
      }

      const session = await this.sessionService.createSession(
        user.id,
        data.userAgent,
        data.ip,
        generateFingerprint(data.ip, data.userAgent),
      );

      const accessToken = await this.tokenService.signAccessToken({
        sub: user.id,
        tid: user.tenantId,
        email: user.email,
        role: user.role,
      });

      await scope.updateIdentitySignIn(identityRecord.id);

      return {
        status: 'SUCCESS',
        user,
        accessToken,
        refreshToken: session.refreshToken,
        session: session.session,
      };
    });
  }

  async refreshSession(
    refreshToken: string,
    ip: string,
    userAgent: string,
  ): Promise<{
    session: typeof sessions.$inferSelect;
    refreshToken: string;
    accessToken: string;
  }> {
    const session = await this.sessionService.validateSession(refreshToken);

    if (!session || !session.user) {
      throw new ApiError('AUTH.INVALID_SESSION');
    }

    const currentFingerprint = generateFingerprint(ip, userAgent);

    if (session.deviceFingerprint !== currentFingerprint) {
      await this.sessionService.revokeSession(session.id);
      throw new ApiError('AUTH.SESSION_HIJACKED');
    }

    await this.sessionService.revokeSession(session.id);

    const newSession = await this.sessionService.createSession(
      session.userId,
      userAgent,
      ip,
      currentFingerprint,
    );

    const { user } = session;

    const accessToken = await this.tokenService.signAccessToken({
      sub: user.id,
      tid: user.tenantId,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      session: newSession.session,
      refreshToken: newSession.refreshToken,
    };
  }

  async logout(refreshToken: string): Promise<void> {
    const session = await this.sessionService.validateSession(refreshToken);

    if (!session) {
      throw new ApiError('AUTH.INVALID_SESSION');
    }

    await this.sessionService.revokeSession(session.id);
  }
}
