import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Request } from 'express';
import multer, { FileFilterCallback, Options, StorageEngine } from 'multer';
import { AppError } from '../middlewares/error.middleware';
import { env } from './env';

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB

const MIME_EXTENSION_MAP: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const ALLOWED_MIME_TYPES = new Set<string>(Object.keys(MIME_EXTENSION_MAP));

/**
 * Configures Multer disk storage, MIME filtering, and file size limits for image uploads.
 */
export class MulterConfig {
  public readonly uploadDir: string;

  constructor(uploadDir: string = env.uploadDir) {
    this.uploadDir = path.isAbsolute(uploadDir)
      ? uploadDir
      : path.resolve(process.cwd(), uploadDir);
    this.ensureUploadDir();
  }

  public createUploader(): multer.Multer {
    const options: Options = {
      storage: this.createStorage(),
      fileFilter: this.fileFilter,
      limits: {
        fileSize: MAX_FILE_SIZE_BYTES,
      },
    };

    return multer(options);
  }

  private ensureUploadDir(): void {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  private createStorage(): StorageEngine {
    return multer.diskStorage({
      destination: (
        _req: Request,
        _file: Express.Multer.File,
        cb: (error: Error | null, destination: string) => void,
      ): void => {
        this.ensureUploadDir();
        cb(null, this.uploadDir);
      },
      filename: (
        _req: Request,
        file: Express.Multer.File,
        cb: (error: Error | null, filename: string) => void,
      ): void => {
        const ext = this.resolveExtension(file);
        const uniqueSuffix = crypto.randomBytes(6).toString('hex');
        cb(null, `${Date.now()}-${uniqueSuffix}${ext}`);
      },
    });
  }

  private fileFilter = (
    _req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback,
  ): void => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
      return;
    }
    cb(new AppError('Invalid file type. Only JPEG, PNG, and WebP images are allowed.', 400));
  };

  private resolveExtension(file: Express.Multer.File): string {
    const originalExt = path.extname(file.originalname).toLowerCase();
    if (originalExt === '.jpg' || originalExt === '.jpeg' || originalExt === '.png' || originalExt === '.webp') {
      return originalExt;
    }
    return MIME_EXTENSION_MAP[file.mimetype] ?? '.jpg';
  }
}

export const multerConfig = new MulterConfig();
export const upload: multer.Multer = multerConfig.createUploader();
