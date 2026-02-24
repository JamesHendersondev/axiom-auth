import { PostgresError } from 'postgres';
import { ApiError } from '@axiom/utils';
import { DB_CONSTRAINT_MAP } from './error-map';

export const handleDatabaseError = async (err: unknown) => {
  if (err instanceof PostgresError) {
    if (err.code === '23505') {
      if (err.constraint_name && DB_CONSTRAINT_MAP[err.constraint_name]) {
        throw new ApiError(DB_CONSTRAINT_MAP[err.constraint_name]);
      }
    } else if (err.code === '23503') {
      throw new ApiError('SYSTEM.FOREIGN_KEY_VIOLATION');
    } else {
      throw new ApiError('SYSTEM.INTERNAL_ERROR');
    }
  }
  throw err;
};
