import knex, { Knex } from 'knex';
import { env } from './env';

/**
 * Singleton wrapper managing the PostgreSQL Knex connection pool.
 */
export class Database {
  private static instance: Database | null = null;
  private readonly connection: Knex;

  private constructor() {
    this.connection = knex({
      client: 'pg',
      connection: {
        host: env.db.host,
        port: env.db.port,
        user: env.db.user,
        password: env.db.password,
        database: env.db.name,
      },
      pool: {
        min: 2,
        max: 10,
      },
    });
  }

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  public getConnection(): Knex {
    return this.connection;
  }

  public async testConnection(): Promise<void> {
    await this.connection.raw('SELECT 1');
  }

  public async close(): Promise<void> {
    await this.connection.destroy();
    Database.instance = null;
  }
}

export const db: Knex = Database.getInstance().getConnection();
