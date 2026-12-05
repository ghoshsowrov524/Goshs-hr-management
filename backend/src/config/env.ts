import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export interface EnvConfig {
  readonly port: number;
  readonly nodeEnv: string;
  readonly db: {
    readonly host: string;
    readonly port: number;
    readonly user: string;
    readonly password: string;
    readonly name: string;
  };
  readonly jwt: {
    readonly secret: string;
    readonly expiresIn: string;
  };
  readonly uploadDir: string;
}

/**
 * Loads and exposes typed environment configuration for the application.
 */
class Environment {
  public readonly config: EnvConfig;

  constructor() {
    this.config = {
      port: this.parseNumber(process.env.PORT, 5000),
      nodeEnv: process.env.NODE_ENV ?? 'development',
      db: {
        host: process.env.DB_HOST ?? 'localhost',
        port: this.parseNumber(process.env.DB_PORT, 5432),
        user: process.env.DB_USER ?? 'postgres',
        password: process.env.DB_PASSWORD ?? 'postgres',
        name: process.env.DB_NAME ?? 'hr-management',
      },
      jwt: {
        secret: process.env.JWT_SECRET ?? 'm360_ict_secret_2026',
        expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
      },
      uploadDir: process.env.UPLOAD_DIR ?? 'uploads',
    };
  }

  private parseNumber(value: string | undefined, fallback: number): number {
    if (!value) {
      return fallback;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
}

export const env: EnvConfig = new Environment().config;
