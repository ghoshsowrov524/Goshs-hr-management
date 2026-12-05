import { NextFunction, Request, Response } from 'express';
import { AttendanceService, attendanceService } from '../services/attendance.service';
import {
  ApiSuccessResponse,
  AttendanceQueryDto,
  AttendanceReportQueryDto,
  AttendanceReportRow,
  AttendanceWithEmployee,
  CreateAttendanceDto,
  PaginationMeta,
  UpdateAttendanceDto,
} from '../types';

interface PaginatedAttendanceResponse {
  success: true;
  data: AttendanceWithEmployee[];
  meta: PaginationMeta;
}

/**
 * HTTP controller handling attendance endpoints and monthly attendance reports.
 */
export class AttendanceController {
  constructor(private readonly service: AttendanceService = attendanceService) {}

  public getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.query as unknown as AttendanceQueryDto;
      const result = await this.service.getAll(query);

      const response: PaginatedAttendanceResponse = {
        success: true,
        data: result.data,
        meta: result.meta,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  public getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Number(req.params.id);
      const record = await this.service.getById(id);

      const response: ApiSuccessResponse<AttendanceWithEmployee> = {
        success: true,
        data: record,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto = req.body as CreateAttendanceDto;
      const record = await this.service.createOrUpdate(dto);

      const response: ApiSuccessResponse<AttendanceWithEmployee> = {
        success: true,
        data: record,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Number(req.params.id);
      const dto = req.body as UpdateAttendanceDto;
      const record = await this.service.update(id, dto);

      const response: ApiSuccessResponse<AttendanceWithEmployee> = {
        success: true,
        data: record,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  public delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Number(req.params.id);
      await this.service.delete(id);

      const response: ApiSuccessResponse<null> = {
        success: true,
        data: null,
        message: 'Attendance record deleted successfully',
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  public getMonthlyReport = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const query = req.query as unknown as AttendanceReportQueryDto;
      const rows = await this.service.getMonthlyReport(query);

      const response: ApiSuccessResponse<AttendanceReportRow[]> = {
        success: true,
        data: rows,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export const attendanceController = new AttendanceController();
