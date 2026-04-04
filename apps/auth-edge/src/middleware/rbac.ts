import type { Permission } from '@axiom/config';
import { ApiError } from '@axiom/utils';
import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

export const requirePermission = (permission: Permission) => {
  return async (c: Context<HonoContext>, next: Next) => {
    const user = c.get('user');
    const logger = c.get('logger');
    const traceId = c.get('traceId');

    if (!user) {
      throw new ApiError('AUTH.INVALID_SESSION', 'User context not found.');
    }

    if (!user.isAgent && user.ev !== true) {
      logger.warn({
        message: 'Access blocked: Email not verified',
        userId: user.sub,
        requiredPermission: permission,
        traceId,
      });
      throw new ApiError('AUTH.VERIFICATION_REQUIRED');
    }

    if (user.isAgent === true) {
      const hasScope = user.scopes?.includes(permission);

      if (!hasScope) {
        logger.warn({
          message: 'Agent unauthorized: missing required scope',
          agentId: user.sub,
          requiredPermission: permission,
          traceId,
        });

        throw new ApiError(
          'AUTH.SESSION_HIJACKED',
          `Access denied. Agent lacks required scope: ${permission}`,
        );
      }

      return await next();
    }

    if (!user.orgId || !user.orgPermissions) {
      throw new ApiError(
        'AUTH.SESSION_HIJACKED',
        'Active organization context required. Please select an organization.',
      );
    }

    const hasPermission = user.orgPermissions.includes(permission);

    if (!hasPermission) {
      logger.warn({
        message: 'User unauthorized: insufficient organization permissions',
        userId: user.sub,
        orgId: user.orgId,
        requiredPermission: permission,
        traceId,
      });

      throw new ApiError(
        'AUTH.SESSION_HIJACKED',
        `Access denied. Missing required permission: ${permission}`,
      );
    }

    await next();
  };
};
