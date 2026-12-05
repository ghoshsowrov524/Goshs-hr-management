import { Knex } from 'knex';
import { db } from '../config/database';
import {
  CreateEmployeeDto,
  Employee,
  EmployeeQueryDto,
  UpdateEmployeeDto,
} from '../types';

export interface EmployeeListResult {
  rows: Employee[];
  total: number;
}

/**
 * Data access layer for employee CRUD, search, pagination, and soft deletion.
 */
export class EmployeeRepository {
  private readonly tableName = 'employees';

  constructor(private readonly knex: Knex = db) {}

  public async findAll(query: EmployeeQueryDto): Promise<EmployeeListResult> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const offset = (page - 1) * limit;
    const search = query.search?.trim();

    const baseQuery = this.knex<Employee>(this.tableName).whereNull('deleted_at');

    if (search) {
      baseQuery.where('name', 'ilike', `%${search}%`);
    }

    const countResult = await baseQuery
      .clone()
      .count<{ count: string }[]>('* as count')
      .first();
    const total = Number(countResult?.count ?? 0);

    const rows = await baseQuery
      .clone()
      .select('*')
      .orderBy('id', 'desc')
      .limit(limit)
      .offset(offset);

    return { rows, total };
  }

  public async findById(id: number): Promise<Employee | undefined> {
    return this.knex<Employee>(this.tableName).where({ id }).whereNull('deleted_at').first();
  }

  public async create(dto: CreateEmployeeDto): Promise<Employee> {
    const [employee] = await this.knex<Employee>(this.tableName)
      .insert({
        name: dto.name,
        age: dto.age,
        designation: dto.designation,
        hiring_date: dto.hiring_date,
        date_of_birth: dto.date_of_birth,
        salary: dto.salary,
        photo_path: dto.photo_path ?? null,
      })
      .returning('*');

    return employee;
  }

  public async update(id: number, dto: UpdateEmployeeDto): Promise<Employee | undefined> {
    const updatePayload: Omit<Partial<Employee>, 'updated_at'> & { updated_at: Knex.Raw } = {
      updated_at: this.knex.fn.now(),
    };

    if (dto.name !== undefined) {
      updatePayload.name = dto.name;
    }
    if (dto.age !== undefined) {
      updatePayload.age = dto.age;
    }
    if (dto.designation !== undefined) {
      updatePayload.designation = dto.designation;
    }
    if (dto.hiring_date !== undefined) {
      updatePayload.hiring_date = dto.hiring_date;
    }
    if (dto.date_of_birth !== undefined) {
      updatePayload.date_of_birth = dto.date_of_birth;
    }
    if (dto.salary !== undefined) {
      updatePayload.salary = dto.salary;
    }
    if (dto.photo_path !== undefined) {
      updatePayload.photo_path = dto.photo_path;
    }

    const [employee] = await this.knex<Employee>(this.tableName)
      .where({ id })
      .whereNull('deleted_at')
      .update(updatePayload)
      .returning('*');

    return employee;
  }

  public async softDelete(id: number): Promise<boolean> {
    const now = new Date();
    const affectedRows = await this.knex<Employee>(this.tableName)
      .where({ id })
      .whereNull('deleted_at')
      .update({
        deleted_at: now,
        updated_at: now,
      });

    return affectedRows > 0;
  }
}

export const employeeRepository = new EmployeeRepository();
