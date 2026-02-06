import { identities, type UnitOfWork, type users } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { eq } from 'drizzle-orm';
import type { TokenService } from '@/crypto/token.service';
import type { PasswordService } from '@/security/password.service';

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

export class AuthService {
  constructor(
    private readonly unitOfWork: UnitOfWork,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
  ) {}

  async register(data: RegisterSchema): Promise<typeof identities.$inferSelect> {
    return this.unitOfWork.execute(async (scope) => {
      const user = await scope.findUserByEmail(data.email);
      if (user) throw new ApiError('User already exists', 409);

      const hashedPassword = await this.passwordService.hash(data.password);

      const [newUser] = await scope.createUser({
        email: data.email,
        name: data.name,
      });

      const [Identity] = await scope.createIdentity(newUser.id, 'email', data.email, {
        passwordHash: hashedPassword,
      });

      return Identity;
    });
  }

  async login(data: LoginInput): Promise<{ user: typeof users.$inferSelect; accessToken: string }> {
    return this.unitOfWork.execute(async (scope) => {
      const user = await scope.findUserByEmail(data.email);

      if (!user) throw new ApiError('Invalid credentials', 401);

      const identityEntry = user.identities.find((entry) => entry.provider === data.email);

      if (!identityEntry || !identityEntry.passwordHash)
        throw new ApiError('Invalid credentials', 401);

      const isValidPassword = await this.passwordService.verify(
        identityEntry.passwordHash,
        data.password,
      );

      if (!isValidPassword) throw new ApiError('Invalid credentials', 401);

      const accessToken = await this.tokenService.signAccessToken({
        sub: user.id,
        tid: user.tenantId,
        email: user.email,
        role: user.role,
      });

      await scope.db
        .update(identities)
        .set({ lastSignInAt: new Date() })
        .where(eq(identities.id, identityEntry.id));

      return { user, accessToken };
    });
  }
}
