import crypto from 'node:crypto';
import { AUTH_CONFIG } from '@axiom/config';
import { sessions, type UnitOfWork, type users } from '@axiom/database';
import { eq } from 'drizzle-orm';

type SessionType = typeof sessions.$inferSelect & {
  user: typeof users.$inferSelect;
};

export class SessionService {
  constructor(private readonly unitOfWork: UnitOfWork) {}
  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  async createSession(
    userId: string,
    userAgent: string | null,
    ip: string | null,
    deviceFingerprint?: string,
  ): Promise<{ session: SessionType; refreshToken: string }> {
    const refreshToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + AUTH_CONFIG.SESSION_EXPIRY_SECONDS * 1000);

    return await this.unitOfWork.execute(async (scope) => {
      const [createdSession] = await scope.db
        .insert(sessions)
        .values({
          tokenHash,
          userAgent,
          ipAddress: ip,
          expiresAt,
          userId,
          deviceFingerprint: deviceFingerprint
            ? deviceFingerprint
            : this.hashToken(userAgent && ip ? userAgent + ip : userId),
        })
        .returning();

      const session = await scope.db.query.sessions.findFirst({
        where: eq(sessions.id, createdSession.id),
        with: {
          user: true,
        },
      });

      if (!session) {
        throw new Error('Failed to create session');
      }

      return { session, refreshToken };
    });
  }

  async validateSession(refreshToken: string): Promise<null | SessionType> {
    const hashedToken = this.hashToken(refreshToken);

    return await this.unitOfWork.execute(async (scope) => {
      const session = await scope.db.query.sessions.findFirst({
        where: eq(sessions.tokenHash, hashedToken),
        with: {
          user: true,
        },
      });

      if (!session) return null;

      if (session.expiresAt < new Date()) {
        await scope.db.delete(sessions).where(eq(sessions.id, session.id));
        return null;
      }

      await scope.db
        .update(sessions)
        .set({ lastActiveAt: new Date() })
        .where(eq(sessions.id, session.id));

      return session;
    });
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.unitOfWork.execute(async (scope) => {
      await scope.db.delete(sessions).where(eq(sessions.id, sessionId));
    });
  }
}
