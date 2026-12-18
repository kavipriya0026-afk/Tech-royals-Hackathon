import crypto from 'crypto';
import { getDb } from '../db/database.js';
import {
  conflictError,
  forbiddenError,
  notFoundError,
  validationError,
} from '../utils/errors.js';
import {
  CATEGORY_AUTO_PRIORITY,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '../utils/constants.js';
import { getCurrentLocalTime, getTodayLocalDate } from '../utils/time.js';
import { createNotification, notifyAdmins } from '../services/notificationsService.js';
import { getBlockingTicket } from '../services/roomsService.js';

function formatTicketRow(db, row, req) {
  const historyRows = db
    .prepare(
      `SELECT th.*, u.name AS actor_name
       FROM ticket_history th
       JOIN users u ON u.id = th.changed_by
       WHERE th.ticket_id = ?
       ORDER BY th.changed_at ASC`
    )
    .all(row.id);

  const origin = req ? `${req.protocol}://${req.get('host')}` : '';
  const photoUrl = row.photo_path
    ? row.photo_path.startsWith('http')
      ? row.photo_path
      : `${origin}${row.photo_path}`
    : null;

  return {
    id: row.id,
    room_id: row.room_id,
    room_code: row.room_code,
    building: row.building,
    floor: row.floor,
    category: row.category,
    priority: row.priority,
    status: row.status,
    description: row.description,
    photo_url: photoUrl,
    reporter_id: row.reporter_id,
    reporter_name: row.reporter_name,
    reporter_email: row.reporter_email,
    reporter: {
      id: row.reporter_id,
      name: row.reporter_name,
      role: row.reporter_role,
    },
    assigned_staff_id: row.assigned_staff_id || null,
    assigned_staff_name: row.assigned_staff_name || null,
    assigned_staff: row.assigned_staff_id
      ? {
          id: row.assigned_staff_id,
          name: row.assigned_staff_name,
        }
      : null,
    resolution_note: row.resolution_note || '',
    created_at: row.created_at,
    updated_at: row.updated_at,
    history: historyRows.map((h) => ({
      id: h.id,
      status: h.status,
      priority: h.priority,
      note: h.note,
      changed_by: h.changed_by,
      changed_at: h.changed_at,
      actor: h.actor_name,
      timestamp: h.changed_at,
    })),
  };
}

function getTicketJoined(db, ticketId) {
  return db
    .prepare(
      `SELECT
         t.*,
         r.room_code, r.building, r.floor,
         rep.name AS reporter_name, rep.email AS reporter_email, rep.role AS reporter_role,
         stf.name AS assigned_staff_name
       FROM tickets t
       JOIN rooms r ON r.id = t.room_id
       JOIN users rep ON rep.id = t.reporter_id
       LEFT JOIN users stf ON stf.id = t.assigned_staff_id
       WHERE t.id = ?`
    )
    .get(ticketId);
}

export function listTickets(req, res, next) {
  try {
    const db = getDb();
    const { status, priority, category, room_id, assigned_to, assigned_staff_id } = req.query;

    const where = [];
    const params = [];

    if (req.user.role === 'STUDENT' || req.user.role === 'FACULTY') {
      if (room_id) {
        // RoomDetailDrawer passes room_id to show linked tickets for a room
        where.push('t.room_id = ?');
        params.push(room_id);
      } else {
        where.push('t.reporter_id = ?');
        params.push(req.user.id);
      }
    } else if (req.user.role === 'STAFF') {
      if (room_id) {
        where.push('t.room_id = ?');
        params.push(room_id);
      } else {
        where.push('t.assigned_staff_id = ?');
        params.push(req.user.id);
      }
    } else if (req.user.role === 'ADMIN') {
      if (room_id) {
        where.push('t.room_id = ?');
        params.push(room_id);
      }
      const assignedFilter = assigned_to || assigned_staff_id;
      if (assignedFilter) {
        where.push('t.assigned_staff_id = ?');
        params.push(assignedFilter);
      }
    }

    if (status) {
      where.push('t.status = ?');
      params.push(String(status).toUpperCase());
    }
    if (priority) {
      where.push('t.priority = ?');
      params.push(String(priority).toUpperCase());
    }
    if (category) {
      where.push('t.category = ?');
      params.push(category);
    }

    const sql = `
      SELECT
        t.*,
        r.room_code, r.building, r.floor,
        rep.name AS reporter_name, rep.email AS reporter_email, rep.role AS reporter_role,
        stf.name AS assigned_staff_name
      FROM tickets t
      JOIN rooms r ON r.id = t.room_id
      JOIN users rep ON rep.id = t.reporter_id
      LEFT JOIN users stf ON stf.id = t.assigned_staff_id
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY t.created_at DESC
    `;

    const rows = db.prepare(sql).all(...params);
    return res.json(rows.map((r) => formatTicketRow(db, r, req)));
  } catch (err) {
    return next(err);
  }
}

export function createTicket(req, res, next) {
  try {
    const db = getDb();
    const { room_id, category, priority, description } = req.body;

    if (!room_id) {
      return next(validationError('room_id is required'));
    }
    if (!TICKET_CATEGORIES.includes(category)) {
      return next(validationError(`Invalid category. Must be one of: ${TICKET_CATEGORIES.join(', ')}`));
    }
    if (!description || String(description).trim().length < 5) {
      return next(validationError('Description must be at least 5 characters.'));
    }

    const resolvedPriority = priority
      ? String(priority).toUpperCase()
      : CATEGORY_AUTO_PRIORITY[category] || 'LOW';

    if (!TICKET_PRIORITIES.includes(resolvedPriority)) {
      return next(validationError(`Invalid priority. Must be one of: ${TICKET_PRIORITIES.join(', ')}`));
    }

    const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

    const createdId = db.transaction(() => {
      const room = db.prepare(`SELECT * FROM rooms WHERE id = ?`).get(room_id);
      if (!room) {
        throw notFoundError('Selected classroom not found');
      }

      const id = `TKT-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
      const now = new Date().toISOString();

      db.prepare(
        `INSERT INTO tickets (
           id, room_id, reporter_id, category, priority, status,
           description, photo_path, assigned_staff_id, resolution_note, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, 'OPEN', ?, ?, NULL, '', ?, ?)`
      ).run(
        id,
        room.id,
        req.user.id,
        category,
        resolvedPriority,
        String(description).trim(),
        photoPath,
        now,
        now
      );

      db.prepare(
        `INSERT INTO ticket_history (id, ticket_id, status, priority, note, changed_by, changed_at)
         VALUES (?, ?, 'OPEN', ?, ?, ?, ?)`
      ).run(
        `th-${crypto.randomUUID().slice(0, 8)}`,
        id,
        resolvedPriority,
        resolvedPriority === 'CRITICAL'
          ? 'Issue reported with CRITICAL priority — room automatically locked.'
          : 'Issue reported via CampusFlow.',
        req.user.id,
        now
      );

      notifyAdmins(db, {
        type: resolvedPriority === 'CRITICAL' ? 'CRITICAL_TICKET' : 'NEW_TICKET',
        message: `${resolvedPriority} ${category} ticket ${id} reported in ${room.room_code}.`,
        link: `/maintenance?ticket=${id}`,
      });

      if (resolvedPriority === 'CRITICAL') {
        db.prepare(`UPDATE rooms SET status = 'MAINTENANCE' WHERE id = ?`).run(room.id);

        const today = getTodayLocalDate();
        const nowTime = getCurrentLocalTime();

        const affectedBookings = db
          .prepare(
            `SELECT id, user_id, date, start_time, end_time
             FROM bookings
             WHERE room_id = ? AND status = 'CONFIRMED'
               AND (date > ? OR (date = ? AND end_time > ?))`
          )
          .all(room.id, today, today, nowTime);

        const cancelStmt = db.prepare(
          `UPDATE bookings SET status = 'CANCELLED', cancelled_at = ? WHERE id = ?`
        );

        for (const bk of affectedBookings) {
          cancelStmt.run(now, bk.id);
          createNotification(db, {
            userId: bk.user_id,
            type: 'BOOKING_CANCELLED_MAINTENANCE',
            message: `Your booking in ${room.room_code} on ${bk.date} (${bk.start_time}–${bk.end_time}) was cancelled due to critical maintenance (${id}).`,
            link: '/bookings',
          });
        }
      }

      return id;
    })();

    const joined = getTicketJoined(db, createdId);
    return res.status(201).json(formatTicketRow(db, joined, req));
  } catch (err) {
    return next(err);
  }
}

export function updateTicket(req, res, next) {
  try {
    const db = getDb();
    const { id } = req.params;
    const { status, priority, assigned_staff_id, resolution_note } = req.body;

    if (req.user.role !== 'ADMIN' && req.user.role !== 'STAFF') {
      return next(forbiddenError('Only ADMIN or assigned STAFF can update tickets.'));
    }

    const updatedId = db.transaction(() => {
      const existing = db.prepare(`SELECT * FROM tickets WHERE id = ?`).get(id);
      if (!existing) {
        throw notFoundError('Ticket not found');
      }

      if (req.user.role === 'STAFF') {
        if (existing.assigned_staff_id !== req.user.id) {
          throw forbiddenError('Staff members can only update tickets assigned to them.');
        }
        if (priority !== undefined || assigned_staff_id !== undefined) {
          throw forbiddenError('Only administrators can change priority or staff assignment.');
        }
        if (status !== undefined) {
          const allowedStaffNext = {
            ASSIGNED: 'IN_PROGRESS',
            IN_PROGRESS: 'RESOLVED',
          };
          if (allowedStaffNext[existing.status] !== status) {
            throw conflictError(
              `Invalid status transition from ${existing.status} to ${status}. Staff may only advance one step at a time.`,
              'INVALID_TRANSITION'
            );
          }
          if (status === 'RESOLVED') {
            const finalNote =
              resolution_note !== undefined ? String(resolution_note).trim() : existing.resolution_note.trim();
            if (!finalNote) {
              throw validationError('resolution_note is required when resolving a ticket.');
            }
          }
        }
      }

      // Admin validations
      if (status !== undefined && !TICKET_STATUSES.includes(status)) {
        throw validationError('Invalid ticket status.');
      }
      if (priority !== undefined && !TICKET_PRIORITIES.includes(priority)) {
        throw validationError('Invalid ticket priority.');
      }

      if (assigned_staff_id !== undefined && assigned_staff_id !== null && assigned_staff_id !== '') {
        const staffRow = db
          .prepare(`SELECT id, role, name FROM users WHERE id = ?`)
          .get(assigned_staff_id);
        if (!staffRow || staffRow.role !== 'STAFF') {
          throw validationError('assigned_staff_id must reference a valid STAFF user.');
        }
      }

      const nextStaffId =
        assigned_staff_id !== undefined ? assigned_staff_id || null : existing.assigned_staff_id;
      const nextPriority = priority !== undefined ? priority : existing.priority;
      const nextNote =
        resolution_note !== undefined ? String(resolution_note).trim() : existing.resolution_note;

      let nextStatus = status !== undefined ? status : existing.status;
      if (
        req.user.role === 'ADMIN' &&
        assigned_staff_id &&
        existing.status === 'OPEN' &&
        status === undefined
      ) {
        nextStatus = 'ASSIGNED';
      }

      if (existing.status === 'RESOLVED' && status && status !== 'RESOLVED') {
        throw conflictError('Cannot reopen an already RESOLVED ticket.', 'INVALID_TRANSITION');
      }

      const now = new Date().toISOString();

      db.prepare(
        `UPDATE tickets
         SET status = ?, priority = ?, assigned_staff_id = ?, resolution_note = ?, updated_at = ?
         WHERE id = ?`
      ).run(nextStatus, nextPriority, nextStaffId, nextNote, now, id);

      const noteParts = [];
      if (nextStaffId && nextStaffId !== existing.assigned_staff_id) {
        const stf = db.prepare(`SELECT name FROM users WHERE id = ?`).get(nextStaffId);
        noteParts.push(`Assigned to ${stf?.name || 'staff'}`);
        createNotification(db, {
          userId: nextStaffId,
          type: 'TICKET_ASSIGNED',
          message: `You have been assigned ticket ${id} (${nextPriority}).`,
          link: `/maintenance?ticket=${id}`,
        });
      }
      if (nextPriority !== existing.priority) {
        noteParts.push(`Priority changed ${existing.priority} → ${nextPriority}`);
      }
      if (nextNote && nextNote !== existing.resolution_note) {
        noteParts.push(nextNote);
      }
      if (noteParts.length === 0 && nextStatus !== existing.status) {
        noteParts.push(`Status changed ${existing.status} → ${nextStatus}`);
      }

      if (noteParts.length > 0 || nextStatus !== existing.status) {
        db.prepare(
          `INSERT INTO ticket_history (id, ticket_id, status, priority, note, changed_by, changed_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).run(
          `th-${crypto.randomUUID().slice(0, 8)}`,
          id,
          nextStatus,
          nextPriority,
          noteParts.join(' · ') || `Updated by ${req.user.name}`,
          req.user.id,
          now
        );
      }

      // Room lock / unlock lifecycle
      if (nextPriority === 'CRITICAL' && nextStatus !== 'RESOLVED') {
        db.prepare(`UPDATE rooms SET status = 'MAINTENANCE' WHERE id = ?`).run(existing.room_id);
      } else if (nextStatus === 'RESOLVED') {
        const remainingCritical = getBlockingTicket(db, existing.room_id);
        if (!remainingCritical) {
          db.prepare(`UPDATE rooms SET status = 'AVAILABLE' WHERE id = ?`).run(existing.room_id);
        }
      }

      if (nextStatus !== existing.status) {
        createNotification(db, {
          userId: existing.reporter_id,
          type: 'TICKET_STATUS_UPDATED',
          message: `Your maintenance ticket ${id} is now ${nextStatus.replace('_', ' ')}.`,
          link: `/maintenance?ticket=${id}`,
        });
      }

      return id;
    })();

    const joined = getTicketJoined(db, updatedId);
    return res.json(formatTicketRow(db, joined, req));
  } catch (err) {
    return next(err);
  }
}
