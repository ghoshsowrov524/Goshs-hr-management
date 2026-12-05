import fs from 'fs';
import path from 'path';
import { multerConfig } from '../config/multer';
import { AppError } from '../middlewares/error.middleware';
import { EmployeeRepository, employeeRepository } from '../repositories/employee.repository';
import {
  CreateEmployeeDto,
  Employee,
  EmployeeQueryDto,
  PaginationMeta,
  UpdateEmployeeDto,
} from '../types';

export interface EmployeeInputWithDob {
  dob?: string;
}

export interface PaginatedEmployeesResult {
  data: Employee[];
  meta: PaginationMeta;
}

/**
 * Business logic layer for employee management, date formatting, and photo cleanup.
 */
export class EmployeeService {
  constructor(private readonly repository: EmployeeRepository = employeeRepository) {}

  public async getAll(query: EmployeeQueryDto): Promise<PaginatedEmployeesResult> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const { rows, total } = await this.repository.findAll({
      page,
      limit,
      search: query.search,
    });

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
      data: rows.map((row) => this.formatEmployee(row)),
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  public async getById(id: number): Promise<Employee> {
    const employee = await this.repository.findById(id);
    if (!employee) {
      throw new AppError('Employee not found', 404);
    }

    return this.formatEmployee(employee);
  }

  public async create(dto: CreateEmployeeDto & EmployeeInputWithDob): Promise<Employee> {
    const dateOfBirth = dto.date_of_birth ?? dto.dob;
    if (!dateOfBirth) {
      throw new AppError('date_of_birth is required', 400);
    }

    const created = await this.repository.create({
      name: dto.name,
      age: dto.age,
      designation: dto.designation,
      hiring_date: dto.hiring_date,
      date_of_birth: dateOfBirth,
      salary: dto.salary,
      photo_path: dto.photo_path ?? null,
    });

    return this.formatEmployee(created);
  }

  public async update(id: number, dto: UpdateEmployeeDto & EmployeeInputWithDob): Promise<Employee> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new AppError('Employee not found', 404);
    }

    const normalizedDto: UpdateEmployeeDto = {
      name: dto.name,
      age: dto.age,
      designation: dto.designation,
      hiring_date: dto.hiring_date,
      date_of_birth: dto.date_of_birth ?? dto.dob,
      salary: dto.salary,
      photo_path: dto.photo_path,
    };

    const updated = await this.repository.update(id, normalizedDto);
    if (!updated) {
      throw new AppError('Employee not found', 404);
    }

    if (
      normalizedDto.photo_path &&
      existing.photo_path &&
      existing.photo_path !== normalizedDto.photo_path
    ) {
      await this.deletePhotoFromDisk(existing.photo_path);
    }

    return this.formatEmployee(updated);
  }

  public async delete(id: number): Promise<void> {
    const deleted = await this.repository.softDelete(id);
    if (!deleted) {
      throw new AppError('Employee not found', 404);
    }
  }

  private formatEmployee(employee: Employee): Employee {
    const numericSalary = Number(employee.salary);

    return {
      ...employee,
      hiring_date: this.formatDateOnly(employee.hiring_date),
      date_of_birth: this.formatDateOnly(employee.date_of_birth),
      salary: Number.isFinite(numericSalary) ? numericSalary : employee.salary,
    };
  }

  private formatDateOnly(value: string | Date): string {
    if (value instanceof Date) {
      const year = value.getFullYear();
      const month = String(value.getMonth() + 1).padStart(2, '0');
      const day = String(value.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }

    const isoDatePrefix = /^(\d{4}-\d{2}-\d{2})/.exec(value.trim());
    if (isoDatePrefix) {
      return isoDatePrefix[1];
    }

    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      const year = parsed.getFullYear();
      const month = String(parsed.getMonth() + 1).padStart(2, '0');
      const day = String(parsed.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }

    return value;
  }

  private async deletePhotoFromDisk(photoPath: string): Promise<void> {
    const filename = path.basename(photoPath);
    if (!filename) {
      return;
    }

    const fullPath = path.join(multerConfig.uploadDir, filename);
    try {
      await fs.promises.unlink(fullPath);
    } catch (error) {
      const nodeError = error as NodeJS.ErrnoException;
      if (nodeError.code !== 'ENOENT') {
        throw error;
      }
    }
  }
}

export const employeeService = new EmployeeService();
