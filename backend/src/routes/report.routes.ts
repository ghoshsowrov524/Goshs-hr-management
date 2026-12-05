import { Router } from 'express';
import Joi from 'joi';
import { AttendanceController, attendanceController } from '../controllers/attendance.controller';
import { AuthMiddleware, authMiddleware } from '../middlewares/auth.middleware';
import {
  ValidationMiddleware,
  validationMiddleware,
} from '../middlewares/validation.middleware';
import { AttendanceReportQueryDto } from '../types';

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

export const attendanceReportQuerySchema = Joi.object<AttendanceReportQueryDto>({
  month: Joi.string().trim().pattern(MONTH_REGEX).required().messages({
    'string.empty': 'Month is required',
    'string.pattern.base': 'Month must be in YYYY-MM format',
    'any.required': 'Month is required',
  }),
  employee_id: Joi.number().integer().positive().optional(),
});

/**
 * Route definitions for reporting endpoints.
 */
export class ReportRoutes {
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
      '/attendance',
      this.validator.validateQuery(attendanceReportQuerySchema),
      this.controller.getMonthlyReport,
    );
  }
}

export const reportRouter: Router = new ReportRoutes().router;
