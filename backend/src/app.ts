import cors from 'cors';
import express, { Application, Router } from 'express';
import { multerConfig } from './config/multer';
import { errorMiddleware } from './middlewares/error.middleware';
import { attendanceRouter } from './routes/attendance.routes';
import { authRouter } from './routes/auth.routes';
import { employeeRouter } from './routes/employee.routes';
import { reportRouter } from './routes/report.routes';

/**
 * Main OOP Express application configuring middleware, static uploads, routes, and error handling.
 */
export class App {
  public readonly app: Application;

  constructor() {
    this.app = express();
    this.configureMiddlewares();
    this.configureRoutes();
    this.configureErrorHandling();
  }

  private configureMiddlewares(): void {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
    this.app.use('/uploads', express.static(multerConfig.uploadDir));
  }

  private configureRoutes(): void {
    const routeMounts: Array<{ path: string; router: Router }> = [
      { path: '/auth', router: authRouter },
      { path: '/employees', router: employeeRouter },
      { path: '/attendance', router: attendanceRouter },
      { path: '/reports', router: reportRouter },
    ];

    for (const { path, router } of routeMounts) {
      this.app.use(path, router);
      this.app.use(`/api${path}`, router);
    }
  }

  private configureErrorHandling(): void {
    this.app.use(errorMiddleware.notFound);
    this.app.use(errorMiddleware.handle);
  }
}

export const app: Application = new App().app;
export default app;
