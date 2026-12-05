import { NextFunction, Request, RequestHandler, Response } from 'express';
import Joi, { ValidationErrorItem } from 'joi';
import { ValidationErrorDetail } from '../types';
import { AppError } from './error.middleware';

type RequestTarget = 'body' | 'query' | 'params';

/**
 * OOP Joi validation middleware for request body, query parameters, and route parameters.
 */
export class ValidationMiddleware {
  public validateBody(schema: Joi.Schema): RequestHandler {
    return this.validateTarget('body', schema);
  }

  public validateQuery(schema: Joi.Schema): RequestHandler {
    return this.validateTarget('query', schema);
  }

  public validateParams(schema: Joi.Schema): RequestHandler {
    return this.validateTarget('params', schema);
  }

  private validateTarget(target: RequestTarget, schema: Joi.Schema): RequestHandler {
    return (req: Request, _res: Response, next: NextFunction): void => {
      const { error, value } = schema.validate(req[target], {
        abortEarly: false,
        stripUnknown: true,
      });

      if (error) {
        const errors: ValidationErrorDetail[] = error.details.map(
          (detail: ValidationErrorItem): ValidationErrorDetail => ({
            field: detail.path.join('.') || target,
            message: detail.message,
          }),
        );
        next(new AppError('Validation failed', 400, errors));
        return;
      }

      this.assignValidatedValue(req, target, value);
      next();
    };
  }

  private assignValidatedValue(req: Request, target: RequestTarget, value: unknown): void {
    switch (target) {
      case 'body':
        req.body = value;
        break;
      case 'query':
        req.query = value as Request['query'];
        break;
      case 'params':
        req.params = value as Request['params'];
        break;
    }
  }
}

export const validationMiddleware = new ValidationMiddleware();
