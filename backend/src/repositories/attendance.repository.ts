import { Knex } from 'knex';
import { db } from '../config/database';
import {
  Attendance,
  AttendanceQueryDto,
  AttendanceReportQueryDto,
  AttendanceReportRow,
  AttendanceWithEmployee,
  CreateAttendanceDto,
  UpdateAttendanceDto,
} from '../types';

export interface AttendanceListResult {
  rows: AttendanceWithEmployee[];
  total: number;
}

interface RawAttendanceReportRow {
  employee_id: number | string;
  name: string;
  designation: string;
  days_present: number | string;
  times_late: number | string;
}

/**
 * Data access layer for attendance records and monthly attendance reports.
 */
export class AttendanceRepository {
  private readonly tableName = 'attendance';

  constructor(private readonly knex: Knex = db) { }

  public async findAll(query: AttendanceQueryDto): Promise<AttendanceListResult> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const offset = (page - 1) * limit;

    const baseQuery = this.knex<Attendance>(this.tableName)
      .innerJoin('employees', 'attendance.employee_id', 'employees.id')
      .whereNull('employees.deleted_at');

    if (query.employee_id !== undefined) {
      baseQuery.where('attendance.employee_id', query.employee_id);
    }

    if (query.date) {
      baseQuery.where('attendance.date', query.date);
    }

    if (query.from) {
      baseQuery.where('attendance.date', '>=', query.from);
    }

    if (query.to) {
      baseQuery.where('attendance.date', '<=', query.to);
    }

    const countResult = await baseQuery
      .clone()
      .count<{ count: string }[]>('attendance.id as count')
      .first();
    const total = Number(countResult?.count ?? 0);

    const rows = (await baseQuery
      .clone()
      .select(
        'attendance.id',
        'attendance.employee_id',
        'attendance.date',
        'attendance.check_in_time',
        'attendance.created_at',
        'attendance.updated_at',
        'employees.name as employee_name',
        'employees.designation as designation',
      )
      .orderBy('attendance.date', 'desc')
      .orderBy('attendance.id', 'desc')
      .limit(limit)
      .offset(offset)) as AttendanceWithEmployee[];

    return { rows, total };
  }

  public async findById(id: number): Promise<AttendanceWithEmployee | undefined> {
    const row = await this.knex<Attendance>(this.tableName)
      .innerJoin('employees', 'attendance.employee_id', 'employees.id')
      .whereNull('employees.deleted_at')
      .where('attendance.id', id)
      .select(
        'attendance.id',
        'attendance.employee_id',
        'attendance.date',
        'attendance.check_in_time',
        'attendance.created_at',
        'attendance.updated_at',
        'employees.name as employee_name',
        'employees.designation as designation',
      )
      .first();

    return row as AttendanceWithEmployee | undefined;
  }

  public async upsert(dto: CreateAttendanceDto): Promise<AttendanceWithEmployee> {
    const [upserted] = await this.knex<Attendance>(this.tableName)
      .insert({
        employee_id: dto.employee_id,
        date: dto.date,
        check_in_time: dto.check_in_time,
      })
      .onConflict(['employee_id', 'date'])
      .merge({
        check_in_time: dto.check_in_time,
        updated_at: this.knex.fn.now(),
      })
      .returning('*');

    const withEmployee = await this.findById(upserted.id);
    if (!withEmployee) {
      throw new Error('Failed to retrieve upserted attendance record');
    }

    return withEmployee;
  }

  public async update(id: number, dto: UpdateAttendanceDto): Promise<AttendanceWithEmployee | undefined> {
    const updatePayload: Omit<Partial<Attendance>, 'updated_at'> & { updated_at: Knex.Raw } = {
      updated_at: this.knex.fn.now(),
    };

    if (dto.employee_id !== undefined) {
      updatePayload.employee_id = dto.employee_id;
    }
    if (dto.date !== undefined) {
      updatePayload.date = dto.date;
    }
    if (dto.check_in_time !== undefined) {
      updatePayload.check_in_time = dto.check_in_time;
    }

    const [updated] = await this.knex<Attendance>(this.tableName)
      .where({ id })
      .update(updatePayload)
      .returning('*');

    if (!updated) {
      return undefined;
    }

    return this.findById(updated.id);
  }

  public async delete(id: number): Promise<boolean> {
    const affectedRows = await this.knex<Attendance>(this.tableName).where({ id }).del();
    return affectedRows > 0;
  }

  public async getMonthlyReport(query: AttendanceReportQueryDto): Promise<AttendanceReportRow[]> {
    const [yearStr, monthStr] = query.month.split('-');
    const year = Number(yearStr);
    const monthNum = Number(monthStr);

    const startDate = `${query.month}-01`;
    const nextMonthYear = monthNum === 12 ? year + 1 : year;
    const nextMonth = monthNum === 12 ? 1 : monthNum + 1;
    const endDate = `${nextMonthYear}-${String(nextMonth).padStart(2, '0')}-01`;

    const reportQuery = this.knex('employees')
      .select(
        'employees.id as employee_id',
        'employees.name as name',
        'employees.designation as designation',
      )
      .count('attendance.id as days_present')
      .select(
        this.knex.raw(
          "COUNT(CASE WHEN attendance.check_in_time > '09:45:00' THEN 1 END) as times_late",
        ),
      )
      .leftJoin('attendance', (join) => {
        join
          .on('employees.id', '=', 'attendance.employee_id')
          .andOn(
            this.knex.raw('attendance.date >= ? AND attendance.date < ?', [startDate, endDate]),
          );
      })
      .whereNull('employees.deleted_at')
      .groupBy('employees.id', 'employees.name', 'employees.designation')
      .orderBy('employees.id', 'asc');

    if (query.employee_id !== undefined) {
      reportQuery.where('employees.id', query.employee_id);
    }

    const rows = (await reportQuery) as unknown as RawAttendanceReportRow[];
    return rows.map((row) => ({
      employee_id: Number(row.employee_id),
      name: row.name,
      designation: row.designation,
      days_present: Number(row.days_present),
      times_late: Number(row.times_late),
    }));
  }
}

export const attendanceRepository = new AttendanceRepository();
