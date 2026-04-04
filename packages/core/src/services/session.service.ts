import crypto from 'node:crypto';
import { AUTH_CONFIG } from '@axiom/config';
import { and, desc, eq, not, schema, type UnitOfWork } from '@axiom/database';

export type SessionType = schema.Session & {
  user: schema.User;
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
        .insert(schema.sessions)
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
        where: eq(schema.sessions.id, createdSession.id),
        with: {
          user: true,
        },
      });

      if (!session) {
        throw new Error('Failed to create session');
      }

      return { session: session as SessionType, refreshToken };
    });
  }

  async validateSession(refreshToken: string): Promise<null | SessionType> {
    const hashedToken = this.hashToken(refreshToken);

    return await this.unitOfWork.execute(async (scope) => {
      const session = await scope.db.query.sessions.findFirst({
        where: eq(schema.sessions.tokenHash, hashedToken),
        with: {
          user: true,
        },
      });

      if (!session) return null;

      if (session.expiresAt < new Date()) {
        await scope.db.delete(schema.sessions).where(eq(schema.sessions.id, session.id));
        return null;
      }

      await scope.db
        .update(schema.sessions)
        .set({ lastActiveAt: new Date() })
        .where(eq(schema.sessions.id, session.id));

      return session as SessionType;
    });
  }

  async revokeSession(sessionId: string, userId: string): Promise<void> {
    await this.unitOfWork.execute(async (scope) => {
      await scope.db
        .delete(schema.sessions)
        .where(and(eq(schema.sessions.id, sessionId), eq(schema.sessions.userId, userId)));
    });
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    await this.unitOfWork.execute(async (scope) => {
      await scope.db.delete(schema.sessions).where(eq(schema.sessions.userId, userId));
    });
  }

  async getSessionsByUserId(userId: string): Promise<schema.Session[]> {
    return await this.unitOfWork.execute(async (scope) => {
      return await scope.db.query.sessions.findMany({
        where: eq(schema.sessions.userId, userId),
        orderBy: [desc(schema.sessions.lastActiveAt)],
      });
    });
  }

  async revokeOtherSessions(userId: string, currentRefreshToken: string): Promise<void> {
    const currentHash = this.hashToken(currentRefreshToken);

    await this.unitOfWork.execute(async (scope) => {
      await scope.db
        .delete(schema.sessions)
        .where(
          and(eq(schema.sessions.userId, userId), not(eq(schema.sessions.tokenHash, currentHash))),
        );
    });
  }
}
