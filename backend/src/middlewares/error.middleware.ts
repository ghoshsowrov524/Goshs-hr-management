import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { env } from '../config/env';
import { ApiErrorResponse, ValidationErrorDetail } from '../types';

interface PostgresErrorLike {
  code: string;
  detail?: string;
}

/**
 * Custom operational error carrying an HTTP status code and optional field-level errors.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: ValidationErrorDetail[];
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 500, errors?: ValidationErrorDetail[]) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global OOP error-handling middleware returning a consistent JSON error envelope.
 */
export class ErrorMiddleware {
  public notFound = (req: Request, _res: Response, next: NextFunction): void => {
    next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
  };

  public handle = (err: Error, _req: Request, res: Response, _next: NextFunction): void => {
    const { statusCode, payload } = this.normalizeError(err);
    res.status(statusCode).json(payload);
  };

  private normalizeError(err: Error): { statusCode: number; payload: ApiErrorResponse } {
    if (err instanceof AppError) {
      const payload: ApiErrorResponse = {
        success: false,
        message: err.message,
      };
      if (err.errors && err.errors.length > 0) {
        payload.errors = err.errors;
      }
      return { statusCode: err.statusCode, payload };
    }

    if (err instanceof multer.MulterError) {
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'File size exceeds the maximum allowed limit of 2MB'
          : err.message;
      return {
        statusCode: 400,
        payload: {
          success: false,
          message,
        },
      };
    }

    if (err instanceof SyntaxError && 'status' in err) {
      return {
        statusCode: 400,
        payload: {
          success: false,
          message: 'Invalid JSON payload',
        },
      };
    }

    if (this.isPostgresError(err)) {
      if (err.code === '23505') {
        return {
          statusCode: 409,
          payload: {
            success: false,
            message: 'A record with the same unique value already exists',
          },
        };
      }
      if (err.code === '23503') {
        return {
          statusCode: 400,
          payload: {
            success: false,
            message: 'Referenced record does not exist',
          },
        };
      }
    }

    const message =
      env.nodeEnv === 'production'
        ? 'Internal server error'
        : err.message || 'Internal server error';

    return {
      statusCode: 500,
      payload: {
        success: false,
        message,
      },
    };
  }

  private isPostgresError(err: Error): err is Error & PostgresErrorLike {
    if (!('code' in err)) {
      return false;
    }
    const candidate = err as Error & { code?: unknown };
    return typeof candidate.code === 'string';
  }
}

export const errorMiddleware = new ErrorMiddleware();
