import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { QueryFailedError } from 'typeorm';
import { HttpError } from '../utils/errors';

interface PgError {
  code?: string;
  detail?: string;
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    res.status(status).json({ message: `File upload error: ${err.message}` });
    return;
  }

  if (err instanceof QueryFailedError) {
    const pgErr = err as unknown as { driverError?: PgError };
    const code = pgErr.driverError?.code;
    if (code === '23505') {
      res.status(409).json({
        message: 'A record with the same unique value already exists',
        detail: pgErr.driverError?.detail,
      });
      return;
    }
    if (code === '23514') {
      res.status(400).json({
        message: 'Database constraint violation',
        detail: pgErr.driverError?.detail,
      });
      return;
    }
    if (code === '23503') {
      res.status(400).json({
        message: 'Referenced record does not exist or is still in use',
        detail: pgErr.driverError?.detail,
      });
      return;
    }
    if (code === '22P02') {
      res.status(400).json({ message: 'Invalid identifier or field syntax' });
      return;
    }
  }

  console.error('Unhandled error:', err);
  res.status(500).json({ message: err.message || 'Internal server error' });
}
