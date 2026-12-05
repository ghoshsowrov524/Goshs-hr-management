import path from 'path';
import type { Knex } from 'knex';
import { env } from './src/config/env';

const sharedConfig: Knex.Config = {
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
  migrations: {
    directory: path.resolve(__dirname, 'src/database/migrations'),
    extension: 'ts',
  },
  seeds: {
    directory: path.resolve(__dirname, 'src/database/seeds'),
    extension: 'ts',
  },
};

const config: Record<string, Knex.Config> = {
  development: sharedConfig,
  production: sharedConfig,
};

export default config;
