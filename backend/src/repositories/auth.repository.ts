import { Knex } from 'knex';
import { db } from '../config/database';
import { HrUser } from '../types';

/**
 * Data access layer for HR user authentication queries.
 */
export class AuthRepository {
  private readonly tableName = 'hr_users';

  constructor(private readonly knex: Knex = db) {}

  public async findByEmail(email: string): Promise<HrUser | undefined> {
    return this.knex<HrUser>(this.tableName)
      .whereRaw('LOWER(email) = ?', [email.trim().toLowerCase()])
      .first();
  }

  public async findById(id: number): Promise<HrUser | undefined> {
    return this.knex<HrUser>(this.tableName).where({ id }).first();
  }
}

export const authRepository = new AuthRepository();
