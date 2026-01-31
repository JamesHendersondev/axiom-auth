export class BaseError extends Error {
  public readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = this.constructor.name;
    this.cause = cause;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export class ApiError extends BaseError {
  constructor(
    message: string,
    public readonly statusCode: number = 500,
    cause?: unknown,
  ) {
    super(message, cause);
  }
}

export class DatabaseError extends BaseError {}
export class RedisError extends BaseError {}
