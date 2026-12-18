import { validationResult } from 'express-validator';
import { validationError } from '../utils/errors.js';

export function handleValidation(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const details = result.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return next(validationError(details[0]?.message || 'Invalid request input', details));
}
