import http from 'http';
import { app } from './app';
import { Database } from './config/database';
import { env } from './config/env';

/**
 * Application server lifecycle manager handling database verification, startup, and shutdown.
 */
export class Server {
  private httpServer: http.Server | null = null;
  private readonly database: Database;

  constructor(private readonly port: number = env.port) {
    this.database = Database.getInstance();
  }

  public async start(): Promise<void> {
    await this.database.testConnection();

    await new Promise<void>((resolve) => {
      this.httpServer = app.listen(this.port, () => {
        console.log(`Server is running on port ${this.port} (${env.nodeEnv})`);
        resolve();
      });
    });

    this.registerShutdownHandlers();
  }

  public async stop(): Promise<void> {
    if (this.httpServer) {
      await new Promise<void>((resolve, reject) => {
        this.httpServer?.close((err) => {
          if (err) {
            reject(err);
            return;
          }
          resolve();
        });
      });
      this.httpServer = null;
    }

    await this.database.close();
  }

  private registerShutdownHandlers(): void {
    const shutdown = async (signal: string): Promise<void> => {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      try {
        await this.stop();
        process.exit(0);
      } catch (error) {
        console.error('Error during graceful shutdown:', error);
        process.exit(1);
      }
    };

    process.on('SIGINT', () => {
      void shutdown('SIGINT');
    });

    process.on('SIGTERM', () => {
      void shutdown('SIGTERM');
    });
  }
}

const server = new Server();

void server.start().catch((error: unknown) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
