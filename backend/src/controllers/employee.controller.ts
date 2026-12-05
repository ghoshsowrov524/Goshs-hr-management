import { NextFunction, Request, Response } from 'express';
import { EmployeeService, employeeService } from '../services/employee.service';
import {
  ApiSuccessResponse,
  CreateEmployeeDto,
  Employee,
  EmployeeQueryDto,
  PaginationMeta,
  UpdateEmployeeDto,
} from '../types';

interface PaginatedEmployeeResponse {
  success: true;
  data: Employee[];
  meta: PaginationMeta;
}

/**
 * HTTP controller handling employee endpoints.
 */
export class EmployeeController {
  constructor(private readonly service: EmployeeService = employeeService) {}

  public getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.query as unknown as EmployeeQueryDto;
      const result = await this.service.getAll(query);

      const response: PaginatedEmployeeResponse = {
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
      const employee = await this.service.getById(id);

      const response: ApiSuccessResponse<Employee> = {
        success: true,
        data: employee,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = req.body as CreateEmployeeDto;
      const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

      const employee = await this.service.create({
        ...body,
        photo_path: photoPath,
      });

      const response: ApiSuccessResponse<Employee> = {
        success: true,
        data: employee,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Number(req.params.id);
      const body = req.body as UpdateEmployeeDto;
      const photoPath = req.file ? `/uploads/${req.file.filename}` : undefined;

      const employee = await this.service.update(id, {
        ...body,
        ...(photoPath !== undefined ? { photo_path: photoPath } : {}),
      });

      const response: ApiSuccessResponse<Employee> = {
        success: true,
        data: employee,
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
        message: 'Employee deleted successfully',
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export const employeeController = new EmployeeController();
