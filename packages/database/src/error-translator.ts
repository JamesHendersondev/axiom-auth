import { ApiError } from '@axiom/utils';
import { PostgresError } from 'postgres';
import { DB_CONSTRAINT_MAP } from './error-map';

export const handleDatabaseError = (err: unknown) => {
  const dbError = err instanceof Error && 'cause' in err ? err.cause : err;

  if (dbError instanceof PostgresError) {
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
