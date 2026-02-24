/** biome-ignore-all lint/style/useNamingConvention: Postgresql Lib uses */
import { ApiError } from '@axiom/utils';
import { DB_CONSTRAINT_MAP } from './error-map';

const isPostgresError = (err: unknown): err is { code: string; constraint_name?: string } => {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as { code: unknown }).code === 'string' &&
    'severity' in err
  );
};

export const handleDatabaseError = (err: unknown) => {
  const dbError = err instanceof Error && 'cause' in err ? err.cause : err;

  if (isPostgresError(dbError)) {
    if (dbError.code === '23505') {
      if (dbError.constraint_name && DB_CONSTRAINT_MAP[dbError.constraint_name]) {
        throw new ApiError(DB_CONSTRAINT_MAP[dbError.constraint_name]);
      }
    } else if (dbError.code === '23503') {
      throw new ApiError('SYSTEM.FOREIGN_KEY_VIOLATION');
    } else {
      throw new ApiError('SYSTEM.INTERNAL_ERROR');
    }
  }

  throw err;
};
