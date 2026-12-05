import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { JwtPayload } from '../types';
import { AppError } from './error.middleware';

/**
 * OOP authentication middleware that validates Bearer JWTs and populates req.user.
 */
export class AuthMiddleware {
  public authenticate = (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const token = this.extractBearerToken(req.headers.authorization);
      req.user = this.verifyToken(token);
      next();
    } catch (error) {
      if (error instanceof AppError) {
        next(error);
        return;
      }
      next(new AppError('Unauthorized: Invalid or expired token', 401));
    }
  };

  private extractBearerToken(authorizationHeader: string | undefined): string {
    if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
      throw new AppError('Unauthorized: Missing or invalid authorization header', 401);
    }

    const token = authorizationHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new AppError('Unauthorized: Token is missing', 401);
    }

    return token;
  }

  private verifyToken(token: string): JwtPayload {
    const decoded = jwt.verify(token, env.jwt.secret);

    if (
      typeof decoded === 'string' ||
      typeof decoded.id !== 'number' ||
      typeof decoded.email !== 'string'
    ) {
      throw new AppError('Unauthorized: Invalid token payload', 401);
    }

    return {
      id: decoded.id,
      email: decoded.email,
      iat: decoded.iat,
      exp: decoded.exp,
    };
  }
}

export const authMiddleware = new AuthMiddleware();
