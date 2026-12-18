import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { getDb } from '../db/database.js';
import { ROLES } from '../utils/constants.js';
import { conflictError, validationError } from '../utils/errors.js';

export function listUsers(req, res, next) {
  try {
    const db = getDb();
    const { role } = req.query;

    if (role && !ROLES.includes(String(role).toUpperCase())) {
      return next(validationError('Invalid role filter'));
    }

    const params = [];
    let where = '';
    if (role) {
      where = 'WHERE u.role = ?';
      params.push(String(role).toUpperCase());
    }

    const rows = db
      .prepare(
        `SELECT
           u.id,
           u.name,
           u.email,
           u.role,
           u.department,
           u.employee_id,
           COALESCE(SUM(CASE WHEN t.status != 'RESOLVED' THEN 1 ELSE 0 END), 0) AS open_ticket_count
         FROM users u
         LEFT JOIN tickets t ON t.assigned_staff_id = u.id
         ${where}
         GROUP BY u.id
         ORDER BY u.name ASC`
      )
      .all(...params);

    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export function createStaff(req, res, next) {
  try {
    const db = getDb();
    const { name, email, password, department = '', employee_id = '' } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = db
      .prepare(`SELECT id FROM users WHERE lower(email) = ?`)
      .get(normalizedEmail);

    if (existing) {
      return next(conflictError('An account with this email already exists.', 'EMAIL_EXISTS'));
    }

    const id = `usr-${crypto.randomUUID().slice(0, 8)}`;
    const createdAt = new Date().toISOString();
    const passwordHash = bcrypt.hashSync(String(password), 10);

    db.prepare(
      `INSERT INTO users (id, name, email, password_hash, role, department, employee_id, created_at)
       VALUES (?, ?, ?, ?, 'STAFF', ?, ?, ?)`
    ).run(
      id,
      String(name).trim(),
      normalizedEmail,
      passwordHash,
      String(department).trim(),
      String(employee_id).trim() || null,
      createdAt
    );

    return res.status(201).json({
      id,
      name: String(name).trim(),
      email: normalizedEmail,
      role: 'STAFF',
      department: String(department).trim(),
      employee_id: String(employee_id).trim() || null,
      created_at: createdAt,
    });
  } catch (err) {
    return next(err);
  }
}
