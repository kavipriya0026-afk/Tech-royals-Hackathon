import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getDb } from '../db/database.js';
import { conflictError, unauthorizedError, validationError } from '../utils/errors.js';
import { PUBLIC_REGISTER_ROLES } from '../utils/constants.js';

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function toAuthUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    department: row.department,
  };
}

export function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const db = getDb();
    const user = db
      .prepare(`SELECT * FROM users WHERE lower(email) = lower(?)`)
      .get(String(email).trim());

    if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
      return next(unauthorizedError('Invalid email or password'));
    }

    const token = signToken(user);
    return res.json({
      token,
      user: toAuthUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

export function register(req, res, next) {
  try {
    const { name, email, password, role = 'STUDENT', department = '' } = req.body;
    const normalizedRole = String(role).toUpperCase();
    if (!PUBLIC_REGISTER_ROLES.includes(normalizedRole)) {
      return next(
        validationError('Public registration only allows STUDENT or FACULTY roles.')
      );
    }

    const db = getDb();
    const existing = db
      .prepare(`SELECT id FROM users WHERE lower(email) = lower(?)`)
      .get(String(email).trim());

    if (existing) {
      return next(conflictError('An account with this email already exists.', 'EMAIL_EXISTS'));
    }

    const id = `usr-${crypto.randomUUID().slice(0, 8)}`;
    const passwordHash = bcrypt.hashSync(String(password), 10);
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO users (id, name, email, password_hash, role, department, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(id, name.trim(), email.trim().toLowerCase(), passwordHash, normalizedRole, department.trim(), now);

    const created = db.prepare(`SELECT * FROM users WHERE id = ?`).get(id);
    const token = signToken(created);

    return res.status(201).json({
      token,
      user: toAuthUser(created),
    });
  } catch (err) {
    return next(err);
  }
}

export function me(req, res) {
  return res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      department: req.user.department,
      register_number: req.user.register_number || null,
      year: req.user.year || null,
      semester: req.user.semester || null,
      employee_id: req.user.employee_id || null,
    },
  });
}
