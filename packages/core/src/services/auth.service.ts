import { identities, type UnitOfWork, type users } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { and, eq } from 'drizzle-orm';
import type { TokenService } from '../crypto/token.service';
import type { PasswordService } from '../security/password.service';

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
}

const EMAIL_PROVIDER = 'email';

export class AuthService {
  constructor(
    private readonly unitOfWork: UnitOfWork,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
  ) {}

  private normalizeEmail(email: string): string {
    return email.toLowerCase().trim();
  }

  async register(data: RegisterSchema): Promise<typeof users.$inferSelect> {
    const normalizedEmail = this.normalizeEmail(data.email);

    return this.unitOfWork.execute(async (scope) => {
      const existingUser = await scope.findUserByEmail(normalizedEmail);
      if (existingUser) throw new ApiError('AUTH.USER_ALREADY_EXISTS');

      const passwordHash = await this.passwordService.hash(data.password);

      const [user] = await scope.createUser({
        email: normalizedEmail,
        name: data.name,
      });

      await scope.createIdentity(user.id, EMAIL_PROVIDER, normalizedEmail, {
        passwordHash,
      });

      return user;
    });
  }

  async login(data: LoginInput): Promise<{ user: typeof users.$inferSelect; accessToken: string }> {
    const normalizedEmail = this.normalizeEmail(data.email);

    return this.unitOfWork.execute(async (scope) => {
      const user = await scope.findUserByEmail(normalizedEmail);

      let hashToVerify = this.passwordService.getDummyHash();
      let identityId: string | null = null;
      const userExists = !!user;

      if (user) {
        const identity = await scope.db.query.identities.findFirst({
          where: and(
            eq(identities.userId, user.id),
            eq(identities.provider, EMAIL_PROVIDER),
            eq(identities.providerId, normalizedEmail),
          ),
        });

        if (identity?.passwordHash) {
          hashToVerify = identity.passwordHash;
          identityId = identity.id;
        }
      }

      const isValid = await this.passwordService.verify(hashToVerify, data.password);

      if (!userExists || !isValid || !identityId) {
        throw new ApiError('AUTH.INVALID_CREDENTIALS');
      }

      const accessToken = await this.tokenService.signAccessToken({
        sub: user.id,
        tid: user.tenantId,
        email: user.email,
        role: user.role,
      });

      await scope.db
        .update(identities)
        .set({ lastSignInAt: new Date() })
        .where(eq(identities.id, identityId));

      return { user, accessToken };
    });
  }
}
