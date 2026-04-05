import { ApiError } from '@axiom/utils';
import { Hono } from 'hono';
import requireAuth from '@/middleware/auth';
import { servicesMiddleware } from '@/middleware/services';
import { getValidData, validate } from '@/middleware/validation';
import { AuthHeadersSchema } from '@/schemas/auth';
import {
  FinalizeAvatarSchema,
  type FinalizeAvatarType,
  GetAvatarUploadUrlSchema,
  type GetAvatarUploadUrlType,
  UpdateProfileSchema,
  type UpdateProfileType,
} from '@/schemas/user';
import type { HonoContext } from '@/types';

const userRouter = new Hono<HonoContext>();

const hashTokenEdge = async (token: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(token);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
};

userRouter.use('*', validate({ headerSchema: AuthHeadersSchema }), servicesMiddleware, requireAuth);

userRouter.get('/me', async (c) => {
  const services = c.get('services');
  const authUser = c.get('user');
  const logger = c.get('logger');

  const user = await services.uof.execute(async (scope) => {
    return await scope.users.findById(authUser.sub);
  });

  if (!user) {
    logger.error({ userId: authUser.sub }, 'Authenticated user not found in database');
    throw new ApiError('AUTH.USER_NOT_FOUND');
  }

  const profile = {
    id: user.id,
    tenantId: user.tenantId,
    email: user.email,
    name: user.name,
    role: user.role,
    emailVerifiedAt: user.emailVerifiedAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLoginAt: user.lastLoginAt,
  };

  return c.get('success')(c, profile, 'SYSTEM.SUCCESS');
});

userRouter.patch('/me', validate({ bodySchema: UpdateProfileSchema }), async (c) => {
  const services = c.get('services');
  const authUser = c.get('user');
  const body = getValidData<UpdateProfileType>(c);

  const updatedUser = await services.uof.execute(async (scope) => {
    return await scope.users.update(authUser.sub, body);
  });

  const profile = {
    id: updatedUser.id,
    tenantId: updatedUser.tenantId,
    email: updatedUser.email,
    name: updatedUser.name,
    role: updatedUser.role,
    updatedAt: updatedUser.updatedAt,
  };

  return c.get('success')(c, profile, 'SYSTEM.SUCCESS');
});

userRouter.get('/me/sessions', async (c) => {
  const { sessionService, cookieService } = c.get('services');
  const authUser = c.get('user');

  const currentRawToken = cookieService.getSessionCookie(c);

  const currentHash = currentRawToken ? await hashTokenEdge(currentRawToken) : null;

  const sessions = await sessionService.getSessionsByUserId(authUser.sub);

  const sessionList = sessions.map((s) => ({
    id: s.id,
    ipAddress: s.ipAddress,
    userAgent: s.userAgent,
    createdAt: s.createdAt,
    lastActiveAt: s.lastActiveAt,
    isCurrent: s.tokenHash === currentHash,
  }));

  return c.get('success')(c, sessionList, 'SYSTEM.SUCCESS');
});

userRouter.delete('/me/sessions/:sessionId', async (c) => {
  const { sessionService } = c.get('services');
  const authUser = c.get('user');
  const sessionId = c.req.param('sessionId');

  await sessionService.revokeSession(sessionId, authUser.sub);

  return c.get('success')(c, {}, 'SYSTEM.SUCCESS');
});

userRouter.post('/me/sessions/revoke-others', async (c) => {
  const { sessionService, cookieService } = c.get('services');
  const authUser = c.get('user');

  const currentRefreshToken = cookieService.getSessionCookie(c);

  if (!currentRefreshToken) {
    throw new ApiError('AUTH.INVALID_SESSION');
  }

  await sessionService.revokeOtherSessions(authUser.sub, currentRefreshToken);

  return c.get('success')(c, {}, 'SYSTEM.SUCCESS');
});

userRouter.post(
  '/me/avatar/upload-url',
  validate({ bodySchema: GetAvatarUploadUrlSchema }),
  async (c) => {
    const { contentType } = getValidData<GetAvatarUploadUrlType>(c);
    const { storageService } = c.get('services');
    const user = c.get('user');
    const tenantId = c.get('tenantId');

    const extension = contentType.split('/')[1] ?? 'png';
    const fileId = crypto.randomUUID();
    const storageKey = `avatars/${tenantId}/${user.sub}-${fileId}.${extension}`;

    const uploadUrl = await storageService.getPresignedUploadUrl(storageKey, contentType, 300);

    const publicUrl = `${c.env.STORAGE_PUBLIC_URL}/${storageKey}`;

    return c.get('success')(c, { uploadUrl, publicUrl }, 'SYSTEM.SUCCESS');
  },
);

userRouter.patch('/me/avatar', validate({ bodySchema: FinalizeAvatarSchema }), async (c) => {
  const { publicUrl } = getValidData<FinalizeAvatarType>(c);
  const { uof } = c.get('services');
  const user = c.get('user');
  const logger = c.get('logger');

  if (!publicUrl.startsWith(c.env.STORAGE_PUBLIC_URL)) {
    logger.warn(
      { userId: user.sub, attemptedUrl: publicUrl },
      'Rejected avatar update: URL domain mismatch.',
    );
    throw new ApiError(
      'SYSTEM.INVALID_REQUEST_BODY',
      'The provided URL does not belong to the authorized storage domain.',
    );
  }

  const updatedProfile = await uof.execute(async (scope) => {
    return await scope.users.update(user.sub, {
      avatarUrl: publicUrl,
    });
  });

  return c.get('success')(c, { avatarUrl: updatedProfile.avatarUrl }, 'SYSTEM.SUCCESS');
});

export default userRouter;
