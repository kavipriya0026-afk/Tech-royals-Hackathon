import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getDb } from '../db/database.js';
import { forbiddenError, unauthorizedError } from '../utils/errors.js';

export function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next(unauthorizedError('Missing or invalid Authorization header'));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(unauthorizedError('Missing bearer token'));
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const db = getDb();
    const user = db
      .prepare(
        `SELECT id, name, email, role, department, register_number, year, semester, employee_id, created_at
         FROM users WHERE id = ?`
      )
      .get(payload.sub);

    if (!user) {
      return next(unauthorizedError('User account no longer exists'));
    }

    // Role ALWAYS comes from the verified DB user, never from X-User-Role
    req.user = user;
    return next();
  } catch {
    return next(unauthorizedError('Invalid or expired token'));
  }
}

export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(unauthorizedError('Authentication required'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        forbiddenError(`Access denied. Required role: ${allowedRoles.join(' or ')}`)
      );
    }
    return next();
  };
}
