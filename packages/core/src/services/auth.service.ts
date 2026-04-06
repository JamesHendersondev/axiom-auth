import { AxiomEvent, MfaStatus, TokenScope, UserStatus } from '@axiom/config';
import { and, eq, schema, type TenantScope, type UnitOfWork } from '@axiom/database';
import { ApiError, calculateDistance, generateFingerprint, isPasswordPwned } from '@axiom/utils';
import type { TokenService } from '../crypto/token.service';
import type { RedisService } from '../infrastructure/redis/services/redis.service';
import { CacheKeys } from '../infrastructure/redis/utils/keys';
import { INCR_ATTEMPTS_LUA } from '../infrastructure/redis/utils/scripts';
import type { MfaService } from '../security/mfa.service';
import type { PasswordService } from '../security/password.service';
import type { EmailVerificationService } from './email-verification.service';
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
  lat: number | undefined;
  long: number | undefined;
}

export type SuccessfulLoginResult = {
  status: 'SUCCESS';
  user: schema.User;
  accessToken: string;
  refreshToken: string;
  session: schema.Session;
};

export type LoginResult =
  | SuccessfulLoginResult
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
    private readonly mfaService: MfaService,
    private readonly redis: RedisService,
    private readonly verificationService: EmailVerificationService,
  ) {}

  async register(data: RegisterSchema): Promise<schema.User> {
    const email = data.email.toLowerCase().trim();

    const isPwned = await isPasswordPwned(data.password);
    if (isPwned) throw new ApiError('AUTH.BREACHED_PASSWORD');

    return await this.unitOfWork.execute(async (scope: TenantScope) => {
      const existingUser = await scope.users.findByEmail(email);
      if (existingUser) throw new ApiError('AUTH.USER_ALREADY_EXISTS');

      const passwordHash = await this.passwordService.hash(data.password);
      const user = await scope.users.create({ email, name: data.name });

      await scope.users.createIdentity(user.id, EMAIL_PROVIDER, email, {
        passwordHash,
      });

      const verificationToken = await this.verificationService.generateToken(email, data.tenantId);

      scope.queueEvent(AxiomEvent.USER_REGISTERED, {
        userId: user.id,
        email: user.email,
        tenantId: data.tenantId,
        token: verificationToken,
      });

      return user;
    });
  }

  async login(data: LoginInput): Promise<LoginResult> {
    const email = data.email.toLowerCase().trim();

    await this.checkBruteForceLockout(email);

    return this.unitOfWork.execute(async (scope: TenantScope) => {
      const user = await scope.users.findByEmail(email);

      const identityRecord = user?.identities.find((id) => id.provider === EMAIL_PROVIDER);
      const hashToVerify = identityRecord?.passwordHash || this.passwordService.dummyHash;
      const isPasswordValid = await this.passwordService.verify(hashToVerify, data.password);

      if (!user || !identityRecord || !isPasswordValid) {
        await this.handleFailedLoginAttempt(email, user?.id || null, scope);
        throw new ApiError('AUTH.INVALID_CREDENTIALS');
      }

      if (user.status === UserStatus.BANNED) {
        throw new ApiError('AUTH.INVALID_CREDENTIALS');
      }

      await this.redis.del(CacheKeys.auth.emailAttempts(email));

      await this.evaluateImpossibleTravel(user, data, scope);

      if (data.lat && data.long) {
        await scope.users.updateLoginMetadata(user.id, data.lat, data.long);
      }

      await scope.users.updateIdentitySignIn(identityRecord.id);

      return await this.determineLoginStatus(user, data, scope);
    });
  }

  private async checkBruteForceLockout(email: string): Promise<void> {
    const isLocked = await this.redis.get(CacheKeys.auth.emailLockout(email));
    if (isLocked) {
      throw new ApiError('AUTH.INVALID_CREDENTIALS');
    }
  }

  private async handleFailedLoginAttempt(
    email: string,
    userId: string | null,
    scope: TenantScope,
  ): Promise<void> {
    const attemptsKey = CacheKeys.auth.emailAttempts(email);
    const windowSeconds = 600;
    const maxAttempts = 5;

    const currentAttempts = await this.redis.client.eval(
      INCR_ATTEMPTS_LUA,
      [attemptsKey],
      [windowSeconds.toString()],
    );

    if (currentAttempts >= maxAttempts) {
      await this.redis.set(CacheKeys.auth.emailLockout(email), 'locked', 1800);
      scope.queueEvent(AxiomEvent.SECURITY_ALERT, {
        userId,
        reason: 'ACCOUNT_LOCKOUT',
        details: { email, attempts: currentAttempts },
      });
    }
  }

  private async evaluateImpossibleTravel(
    user: schema.User,
    data: LoginInput,
    scope: TenantScope,
  ): Promise<void> {
    if (!data.lat || !data.long || !user.lastLoginLat || !user.lastLoginLong || !user.lastLoginAt) {
      return;
    }

    const distance = calculateDistance(data.lat, data.long, user.lastLoginLat, user.lastLoginLong);
    const hoursSinceLastLogin =
      (Date.now() - new Date(user.lastLoginAt).getTime()) / (1000 * 60 * 60);
    const velocity = distance / hoursSinceLastLogin;

    if (hoursSinceLastLogin > 0 && velocity > 1000) {
      scope.queueEvent(AxiomEvent.SECURITY_ALERT, {
        userId: user.id,
        tenantId: user.tenantId,
        reason: 'IMPOSSIBLE_TRAVEL',
        details: {
          velocity: `${Math.round(velocity)} km/h`,
          distance: `${Math.round(distance)} km`,
        },
      });
    }
  }

  private async determineLoginStatus(
    user: schema.User,
    data: LoginInput,
    scope: TenantScope,
  ): Promise<LoginResult> {
    const activeFactor = await scope.db.query.mfaFactors.findFirst({
      where: and(
        eq(schema.mfaFactors.userId, user.id),
        eq(schema.mfaFactors.status, MfaStatus.ACTIVE),
      ),
    });

    if (activeFactor) {
      const mfaToken = await this.tokenService.signMfaPendingToken(
        user.id,
        user.tenantId,
        !!user.emailVerifiedAt,
      );
      return { status: 'MFA_REQUIRED', mfaToken };
    }

    return this.finalizeAuthentication(user, data.ip, data.userAgent);
  }

  async loginWithSocial(
    tenantId: string,
    provider: string,
    providerId: string,
    email: string,
    ip: string,
    userAgent: string,
  ): Promise<LoginResult> {
    const normalizedEmail = email.toLowerCase().trim();

    const user = await this.unitOfWork.execute(async (scope: TenantScope) => {
      const existingUser = await scope.users.findByEmail(normalizedEmail);

      if (existingUser) {
        const identityRecord = existingUser.identities.find(
          (id: { provider: string; providerId: string }) =>
            id.provider === provider && id.providerId === providerId,
        );

        if (identityRecord) {
          await scope.users.updateIdentitySignIn(identityRecord.id);
        } else {
          await scope.users.createIdentity(existingUser.id, provider, providerId, {});
        }
        return existingUser;
      }

      const newUser = await scope.users.create({
        email: normalizedEmail,
      });

      await scope.users.createIdentity(newUser.id, provider, providerId, {});

      scope.queueEvent(AxiomEvent.USER_REGISTERED, {
        userId: newUser.id,
        email: newUser.email,
        tenantId,
        provider,
      });

      return newUser;
    });

    return this.finalizeAuthentication(user, ip, userAgent);
  }

  async verifyMfaLogin(
    mfaToken: string,
    code: string,
    ip: string,
    userAgent: string,
  ): Promise<SuccessfulLoginResult> {
    const payload = await this.tokenService.verifyToken(mfaToken);

    if (payload.scope !== TokenScope.MFA_PENDING) {
      throw new ApiError('AUTH.INVALID_SESSION');
    }

    const userId = payload.sub;

    return this.unitOfWork.execute(async (scope: TenantScope) => {
      const user = await scope.db.query.users.findFirst({
        where: eq(schema.users.id, userId),
      });

      if (!user) {
        throw new ApiError('AUTH.INVALID_SESSION');
      }

      const isValid = await this.validateMfaChallenge(userId, code, scope);

      if (!isValid) {
        throw new ApiError('MFA.VERIFICATION_FAILED');
      }

      return (await this.finalizeAuthentication(user, ip, userAgent)) as SuccessfulLoginResult;
    });
  }

  private async validateMfaChallenge(
    userId: string,
    code: string,
    scope: TenantScope,
  ): Promise<boolean> {
    const activeFactor = await scope.db.query.mfaFactors.findFirst({
      where: and(
        eq(schema.mfaFactors.userId, userId),
        eq(schema.mfaFactors.status, MfaStatus.ACTIVE),
      ),
    });

    if (activeFactor) {
      const isValidTotp = this.mfaService.verifyCode(code, activeFactor.secret);
      if (isValidTotp) return true;
    }

    const unusedCodes = await scope.backupCodes.findUnused(userId);

    for (const backupCode of unusedCodes) {
      const isMatch = await this.passwordService.verify(backupCode.codeHash, code);
      if (isMatch) {
        await scope.backupCodes.markUsed(backupCode.id);
        return true;
      }
    }
    return false;
  }

  async finalizeAuthentication(
    user: schema.User,
    ip: string,
    userAgent: string,
  ): Promise<SuccessfulLoginResult> {
    const session = await this.sessionService.createSession(
      user.id,
      userAgent,
      ip,
      generateFingerprint(ip, userAgent),
    );
    const accessToken = await this.tokenService.signAccessToken({
      sub: user.id,
      tid: user.tenantId,
      email: user.email,
      role: user.role,
      ev: !!user.emailVerifiedAt,
    });
    return {
      status: 'SUCCESS',
      user,
      accessToken,
      refreshToken: session.refreshToken,
      session: session.session,
    };
  }

  async refreshSession(refreshToken: string, ip: string, userAgent: string) {
    const session = await this.sessionService.validateSession(refreshToken);
    if (!session?.user) throw new ApiError('AUTH.INVALID_SESSION');

    const currentFingerprint = generateFingerprint(ip, userAgent);
    if (session.deviceFingerprint !== currentFingerprint) {
      await this.sessionService.revokeSession(session.id, session.userId);
      throw new ApiError('AUTH.SESSION_HIJACKED');
    }

    await this.sessionService.revokeSession(session.id, session.userId);

    const newSession = await this.sessionService.createSession(
      session.userId,
      userAgent,
      ip,
      currentFingerprint,
    );

    const accessToken = await this.tokenService.signAccessToken({
      sub: session.user.id,
      tid: session.user.tenantId,
      email: session.user.email,
      role: session.user.role,
      ev: !!session.user.emailVerifiedAt,
    });

    return {
      accessToken,
      session: newSession.session,
      refreshToken: newSession.refreshToken,
    };
  }

  async logout(refreshToken: string) {
    const session = await this.sessionService.validateSession(refreshToken);

    if (session) {
      await this.sessionService.revokeSession(session.id, session.userId);
    }
  }

  async switchOrganization(userId: string, targetOrgId: string): Promise<string> {
    return await this.unitOfWork.execute(async (scope) => {
      const membership = await scope.db.query.organizationMembers.findFirst({
        where: and(
          eq(schema.organizationMembers.userId, userId),
          eq(schema.organizationMembers.organizationId, targetOrgId),
        ),
        with: {
          role: true,
        },
      });

      if (!membership?.role) {
        throw new ApiError('AUTH.INVALID_SESSION');
      }

      const permissions = await scope.organizations.getMemberPermissions(targetOrgId, userId);

      const user = await scope.users.findById(userId);

      if (!user) {
        throw new ApiError('AUTH.USER_NOT_FOUND');
      }

      const accessToken = await this.tokenService.signAccessToken({
        sub: user.id,
        tid: user.tenantId,
        email: user.email,
        role: user.role,
        ev: !!user.emailVerifiedAt,
        orgId: targetOrgId,
        orgRole: membership.role.name,
        orgPermissions: permissions,
      });

      return accessToken;
    });
  }

  async validateAgentCredentials(tenantId: string, clientId: string, clientSecret: string) {
    return await this.unitOfWork.execute(async (scope: TenantScope) => {
      const credential = await scope.agents.findByClientId(clientId);

      if (!credential || credential.agent.tenantId !== tenantId) {
        throw new ApiError('AUTH.INVALID_CREDENTIALS');
      }

      const isMatch = await this.passwordService.verify(credential.clientSecretHash, clientSecret);

      if (!isMatch) throw new ApiError('AUTH.INVALID_CREDENTIALS');

      await scope.agents.updateLastUsed(credential.id);

      return {
        agentId: credential.agentId,
        name: credential.agent.name,
        scopes: credential.scopes,
      };
    });
  }

  async verifyEmail(token: string): Promise<void> {
    const payload = await this.verificationService.verifyAndConsume(token);

    await this.unitOfWork.execute(async (scope: TenantScope) => {
      const user = await scope.users.findByEmail(payload.email);

      if (!user) {
        throw new ApiError('AUTH.USER_NOT_FOUND');
      }

      await scope.users.verifyEmail(user.id);

      this.redis.del(CacheKeys.auth.emailAttempts(payload.email));
    });
  }

  async resendVerificationEmail(userId: string, tenantId: string): Promise<void> {
    await this.unitOfWork.execute(async (scope: TenantScope) => {
      const user = await scope.users.findById(userId);

      if (!user) {
        throw new ApiError('AUTH.USER_NOT_FOUND');
      }

      if (user.emailVerifiedAt) {
        throw new ApiError('SYSTEM.INVALID_REQUEST_BODY', 'Email is already verified.');
      }

      const token = await this.verificationService.generateToken(user.email, tenantId);

      scope.queueEvent(AxiomEvent.USER_REGISTERED, {
        userId: user.id,
        email: user.email,
        tenantId: tenantId,
        token: token,
        isResend: true,
      });
    });
  }
}
