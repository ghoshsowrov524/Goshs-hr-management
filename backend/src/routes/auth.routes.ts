import { Router } from 'express';
import Joi from 'joi';
import { AuthController, authController } from '../controllers/auth.controller';
import {
  ValidationMiddleware,
  validationMiddleware,
} from '../middlewares/validation.middleware';
import { LoginDto } from '../types';

export const loginSchema = Joi.object<LoginDto>({
  email: Joi.string().trim().email().required().messages({
    'string.empty': 'Email is required',
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string().min(1).required().messages({
    'string.empty': 'Password is required',
    'any.required': 'Password is required',
  }),
});

/**
 * Route definitions for the authentication module.
 */
export class AuthRoutes {
  public readonly router: Router;

  constructor(
    private readonly controller: AuthController = authController,
    private readonly validator: ValidationMiddleware = validationMiddleware,
  ) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post('/login', this.validator.validateBody(loginSchema), this.controller.login);
  }
}

export const authRouter: Router = new AuthRoutes().router;
