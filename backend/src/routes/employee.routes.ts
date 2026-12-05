import fs from 'fs';
import { NextFunction, Request, Response, Router } from 'express';
import Joi from 'joi';
import { upload } from '../config/multer';
import { EmployeeController, employeeController } from '../controllers/employee.controller';
import { AuthMiddleware, authMiddleware } from '../middlewares/auth.middleware';
import {
  ValidationMiddleware,
  validationMiddleware,
} from '../middlewares/validation.middleware';
import {
  CreateEmployeeDto,
  EmployeeQueryDto,
  IdParamDto,
  UpdateEmployeeDto,
} from '../types';

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isValidCalendarDate = (value: string, helpers: Joi.CustomHelpers): string | Joi.ErrorReport => {
  if (!DATE_ONLY_REGEX.test(value)) {
    return helpers.error('date.format');
  }

  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return helpers.error('date.invalid');
  }

  return value;
};

const dateStringSchema = Joi.string()
  .trim()
  .custom(isValidCalendarDate, 'YYYY-MM-DD validation')
  .messages({
    'date.format': '{{#label}} must be in YYYY-MM-DD format',
    'date.invalid': '{{#label}} must be a valid calendar date',
  });

export const employeeIdParamSchema = Joi.object<IdParamDto>({
  id: Joi.number().integer().positive().required(),
});

export const employeeQuerySchema = Joi.object<EmployeeQueryDto>({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().trim().allow('').optional(),
});

export const createEmployeeSchema = Joi.object<CreateEmployeeDto>({
  name: Joi.string().trim().min(1).max(255).required(),
  age: Joi.number().integer().min(1).max(150).required(),
  designation: Joi.string().trim().min(1).max(255).required(),
  hiring_date: dateStringSchema.required(),
  date_of_birth: dateStringSchema.required(),
  salary: Joi.number().min(0).required(),
});

export const updateEmployeeSchema = Joi.object<UpdateEmployeeDto>({
  name: Joi.string().trim().min(1).max(255).optional(),
  age: Joi.number().integer().min(1).max(150).optional(),
  designation: Joi.string().trim().min(1).max(255).optional(),
  hiring_date: dateStringSchema.optional(),
  date_of_birth: dateStringSchema.optional(),
  salary: Joi.number().min(0).optional(),
});

/**
 * Route definitions for the employee management module.
 */
export class EmployeeRoutes {
  public readonly router: Router;

  constructor(
    private readonly controller: EmployeeController = employeeController,
    private readonly auth: AuthMiddleware = authMiddleware,
    private readonly validator: ValidationMiddleware = validationMiddleware,
  ) {
    this.router = Router();
    this.initializeRoutes();
  }

  private normalizeDob = (req: Request, _res: Response, next: NextFunction): void => {
    if (req.body && typeof req.body === 'object') {
      const body = req.body as Record<string, unknown>;
      if (body.dob !== undefined && body.date_of_birth === undefined) {
        body.date_of_birth = body.dob;
      }
    }
    next();
  };

  private cleanupUploadedFileOnError = (
    err: Error,
    req: Request,
    _res: Response,
    next: NextFunction,
  ): void => {
    if (req.file?.path) {
      fs.unlink(req.file.path, () => undefined);
    }
    next(err);
  };

  private initializeRoutes(): void {
    this.router.use(this.auth.authenticate);

    this.router.get('/', this.validator.validateQuery(employeeQuerySchema), this.controller.getAll);

    this.router.get(
      '/:id',
      this.validator.validateParams(employeeIdParamSchema),
      this.controller.getById,
    );

    this.router.post(
      '/',
      upload.single('photo'),
      this.normalizeDob,
      this.validator.validateBody(createEmployeeSchema),
      this.controller.create,
    );

    this.router.put(
      '/:id',
      this.validator.validateParams(employeeIdParamSchema),
      upload.single('photo'),
      this.normalizeDob,
      this.validator.validateBody(updateEmployeeSchema),
      this.controller.update,
    );

    this.router.delete(
      '/:id',
      this.validator.validateParams(employeeIdParamSchema),
      this.controller.delete,
    );

    this.router.use(this.cleanupUploadedFileOnError);
  }
}

export const employeeRouter: Router = new EmployeeRoutes().router;
