export class AppError extends Error {
  constructor(status, message, code = 'SERVER_ERROR', extra = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

export function validationError(message, details = []) {
  return new AppError(400, message, 'VALIDATION_ERROR', { details });
}

export function unauthorizedError(message = 'Authentication required') {
  return new AppError(401, message, 'UNAUTHORIZED');
}

export function forbiddenError(message = 'Insufficient permissions') {
  return new AppError(403, message, 'FORBIDDEN');
}

export function notFoundError(message = 'Resource not found') {
  return new AppError(404, message, 'NOT_FOUND');
}

export function conflictError(message, code = 'CONFLICT', extra = {}) {
  return new AppError(409, message, code, extra);
}
