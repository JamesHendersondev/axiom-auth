import crypto from 'node:crypto';
import { sessions, type UnitOfWork } from '@axiom/database';
// import { ApiError } from "@axiom/utils";

export class SessionService {
  constructor(private readonly unitOfWork: UnitOfWork) {}
  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  public async createSession(
    userId: string,
    userAgent: string | null,
    ip: string | null,
    deviceFingerprint?: string,
  ) {
    const refreshToken = crypto.randomBytes(32).toString('hex');
    const hashedRefreshToken = this.hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    return await this.unitOfWork.execute(async (scope) => {
      return await scope.db.insert(sessions).values({
        tokenHash: hashedRefreshToken,
        userAgent,
        ipAddress: ip,
        expiresAt,
        createdAt: new Date(),
        userId,
        deviceFingerprint: deviceFingerprint
          ? deviceFingerprint
          : this.hashToken(ip && userAgent ? userAgent + ip : userId),
      });
    });
  }
}
