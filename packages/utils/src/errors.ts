class BaseError extends Error {
  cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = this.constructor.name;
    this.cause = cause;
  }
}

class ApiError extends BaseError {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number = 500, cause?: unknown) {
    super(message, cause);
    this.statusCode = statusCode;
  }
}

class DatabaseError extends BaseError {}
class RedisError extends BaseError {}

export { BaseError, ApiError, DatabaseError, RedisError };
