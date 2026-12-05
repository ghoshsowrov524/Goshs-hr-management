import { AppError } from '../middlewares/error.middleware';
import { AttendanceRepository, attendanceRepository } from '../repositories/attendance.repository';
import { EmployeeRepository, employeeRepository } from '../repositories/employee.repository';
import {
  AttendanceQueryDto,
  AttendanceReportQueryDto,
  AttendanceReportRow,
  AttendanceWithEmployee,
  CreateAttendanceDto,
  PaginationMeta,
  UpdateAttendanceDto,
} from '../types';

export interface PaginatedAttendanceResult {
  data: AttendanceWithEmployee[];
  meta: PaginationMeta;
}

/**
 * Business logic layer for attendance tracking, upsertion, and monthly reporting.
 */
export class AttendanceService {
  constructor(
    private readonly repository: AttendanceRepository = attendanceRepository,
    private readonly employeeRepo: EmployeeRepository = employeeRepository,
  ) {}

  public async getAll(query: AttendanceQueryDto): Promise<PaginatedAttendanceResult> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const { rows, total } = await this.repository.findAll({
      ...query,
      page,
      limit,
    });

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
      data: rows.map((row) => this.formatAttendance(row)),
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  public async getById(id: number): Promise<AttendanceWithEmployee> {
    const record = await this.repository.findById(id);
    if (!record) {
      throw new AppError('Attendance record not found', 404);
    }

    return this.formatAttendance(record);
  }

  public async createOrUpdate(dto: CreateAttendanceDto): Promise<AttendanceWithEmployee> {
    const employee = await this.employeeRepo.findById(dto.employee_id);
    if (!employee) {
      throw new AppError('Employee not found', 404);
    }

    const normalizedTime = this.normalizeCheckInTime(dto.check_in_time);
    const upserted = await this.repository.upsert({
      employee_id: dto.employee_id,
      date: dto.date,
      check_in_time: normalizedTime,
    });

    return this.formatAttendance(upserted);
  }

  public async update(id: number, dto: UpdateAttendanceDto): Promise<AttendanceWithEmployee> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new AppError('Attendance record not found', 404);
    }

    if (dto.employee_id !== undefined) {
      const employee = await this.employeeRepo.findById(dto.employee_id);
      if (!employee) {
        throw new AppError('Employee not found', 404);
      }
    }

    const updated = await this.repository.update(id, {
      ...dto,
      check_in_time:
        dto.check_in_time !== undefined ? this.normalizeCheckInTime(dto.check_in_time) : undefined,
    });

    if (!updated) {
      throw new AppError('Attendance record not found', 404);
    }

    return this.formatAttendance(updated);
  }

  public async delete(id: number): Promise<void> {
    const deleted = await this.repository.delete(id);
    if (!deleted) {
      throw new AppError('Attendance record not found', 404);
    }
  }

  public async getMonthlyReport(query: AttendanceReportQueryDto): Promise<AttendanceReportRow[]> {
    return this.repository.getMonthlyReport(query);
  }

  private normalizeCheckInTime(time: string): string {
    const trimmed = time.trim();
    return /^\d{2}:\d{2}$/.test(trimmed) ? `${trimmed}:00` : trimmed;
  }

  private formatAttendance(record: AttendanceWithEmployee): AttendanceWithEmployee {
    return {
      ...record,
      date: this.formatDateOnly(record.date),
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
}

export const attendanceService = new AttendanceService();
