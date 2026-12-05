import { Router } from 'express';
import Joi from 'joi';
import { AttendanceController, attendanceController } from '../controllers/attendance.controller';
import { AuthMiddleware, authMiddleware } from '../middlewares/auth.middleware';
import {
  ValidationMiddleware,
  validationMiddleware,
} from '../middlewares/validation.middleware';
import {
  AttendanceQueryDto,
  CreateAttendanceDto,
  IdParamDto,
  UpdateAttendanceDto,
} from '../types';

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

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

const timeStringSchema = Joi.string().trim().pattern(TIME_REGEX).messages({
  'string.pattern.base': '{{#label}} must be a valid time in HH:MM or HH:MM:SS format',
});

export const attendanceIdParamSchema = Joi.object<IdParamDto>({
  id: Joi.number().integer().positive().required(),
});

export const attendanceQuerySchema = Joi.object<AttendanceQueryDto>({
  employee_id: Joi.number().integer().positive().optional(),
  date: dateStringSchema.optional(),
  from: dateStringSchema.optional(),
  to: dateStringSchema.optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

export const createAttendanceSchema = Joi.object<CreateAttendanceDto>({
  employee_id: Joi.number().integer().positive().required(),
  date: dateStringSchema.required(),
  check_in_time: timeStringSchema.required(),
});

export const updateAttendanceSchema = Joi.object<UpdateAttendanceDto>({
  employee_id: Joi.number().integer().positive().optional(),
  date: dateStringSchema.optional(),
  check_in_time: timeStringSchema.optional(),
}).min(1);

/**
 * Route definitions for the attendance tracking module.
 */
export class AttendanceRoutes {
  public readonly router: Router;

  constructor(
    private readonly controller: AttendanceController = attendanceController,
    private readonly auth: AuthMiddleware = authMiddleware,
    private readonly validator: ValidationMiddleware = validationMiddleware,
  ) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.use(this.auth.authenticate);

    this.router.get(
      '/',
      this.validator.validateQuery(attendanceQuerySchema),
      this.controller.getAll,
    );

    this.router.get(
      '/:id',
      this.validator.validateParams(attendanceIdParamSchema),
      this.controller.getById,
    );

    this.router.post(
      '/',
      this.validator.validateBody(createAttendanceSchema),
      this.controller.create,
    );

    this.router.put(
      '/:id',
      this.validator.validateParams(attendanceIdParamSchema),
      this.validator.validateBody(updateAttendanceSchema),
      this.controller.update,
    );

    this.router.delete(
      '/:id',
      this.validator.validateParams(attendanceIdParamSchema),
      this.controller.delete,
    );
  }
}

export const attendanceRouter: Router = new AttendanceRoutes().router;
