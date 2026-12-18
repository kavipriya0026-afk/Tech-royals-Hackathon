import multer from 'multer';
import { AppError } from '../utils/errors.js';

export function notFoundHandler(_req, res) {
  res.status(404).json({
    message: 'Endpoint not found',
    code: 'NOT_FOUND',
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        message: 'Uploaded file exceeds maximum allowed size of 5 MB.',
        code: 'FILE_TOO_LARGE',
      });
    }
    return res.status(400).json({
      message: err.message || 'File upload error',
      code: 'UPLOAD_ERROR',
    });
  }

  if (err instanceof AppError) {
    return res.status(err.status).json({
      message: err.message,
      code: err.code,
      ...(err.extra || {}),
    });
  }

  if (err?.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    return res.status(409).json({
      message: 'A record with this unique value already exists.',
      code: 'DUPLICATE_RECORD',
    });
  }

  console.error('[CampusFlow Server Error]', err);
  return res.status(500).json({
    message: 'Internal server error',
    code: 'INTERNAL_ERROR',
  });
}
