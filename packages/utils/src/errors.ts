import { getMessage, type MessageKey } from './lib/messages';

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
  public readonly statusCode: number;
  public readonly code: string;
  public readonly message: string;

  constructor(key: MessageKey, cause?: unknown) {
    const messageObj = getMessage(key);
    super(messageObj.message, cause);
    this.statusCode = messageObj.status;
    this.code = messageObj.code;
    this.message = messageObj.message;
  }
}

export class DatabaseError extends BaseError {}
export class RedisError extends BaseError {}
