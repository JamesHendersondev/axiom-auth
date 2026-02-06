import type { identities, UnitOfWork } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import type { PasswordService } from '@/security/password.service';

interface RegisterSchema {
  email: string;
  password: string;
  name?: string | undefined;
  tenantId: string;
}

export class AuthService {
  constructor(
    private readonly unitOfWork: UnitOfWork,
    private readonly passwordService: PasswordService,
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
}
