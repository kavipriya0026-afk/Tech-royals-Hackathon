import crypto from 'crypto';
import { getDb } from '../db/database.js';
import { conflictError, notFoundError } from '../utils/errors.js';
import { getCurrentLocalTime, getTodayLocalDate } from '../utils/time.js';
import { enrichRoom, getBlockingTicket, parseFacilities } from '../services/roomsService.js';

export function listRooms(req, res, next) {
  try {
    const db = getDb();
    const {
      date,
      start_time,
      end_time,
      floor,
      min_capacity,
      facilities,
      building,
      status,
    } = req.query;

    const where = [];
    const params = [];

    if (building) {
      let targetBuilding = String(building).trim();
      // Support default frontend building selector seamlessly when DB has 'Main Block'
      if (targetBuilding === 'Academic Block A') {
        const hasExact = db
          .prepare(`SELECT 1 FROM rooms WHERE building = ? LIMIT 1`)
          .get(targetBuilding);
        if (!hasExact) {
          targetBuilding = 'Main Block';
        }
      }
      where.push('building = ?');
      params.push(targetBuilding);
    }

    if (floor && floor !== 'ALL') {
      where.push('floor = ?');
      params.push(Number(floor));
    }

    if (min_capacity) {
      where.push('capacity >= ?');
      params.push(Number(min_capacity));
    }

    const sql = `SELECT * FROM rooms ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY floor ASC, room_code ASC`;
    const rows = db.prepare(sql).all(...params);

    const requiredFacilities = facilities
      ? String(facilities)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    let rooms = rows.map((row) =>
      enrichRoom(db, row, {
        date,
        startTime: start_time,
        endTime: end_time,
        viewerRole: req.user.role,
      })
    );

    if (requiredFacilities.length > 0) {
      rooms = rooms.filter((r) => requiredFacilities.every((f) => r.facilities.includes(f)));
    }

    if (status && status !== 'ALL') {
      const targetStatus = String(status).toUpperCase();
      rooms = rooms.filter((r) => r.slot_status === targetStatus || r.status === targetStatus);
    }

    return res.json(rooms);
  } catch (err) {
    return next(err);
  }
}

export function getRoomById(req, res, next) {
  try {
    const db = getDb();
    const { id } = req.params;
    const date = req.query.date || getTodayLocalDate();

    const row = db.prepare(`SELECT * FROM rooms WHERE id = ?`).get(id);
    if (!row) {
      return next(notFoundError('Room not found'));
    }

    const enriched = enrichRoom(db, row, { date, viewerRole: req.user.role });

    const bookings = db
      .prepare(
        `SELECT start_time, end_time, purpose
         FROM bookings
         WHERE room_id = ? AND date = ? AND status = 'CONFIRMED'
         ORDER BY start_time ASC`
      )
      .all(id, date);

    const timeline = [];
    if (row.status === 'MAINTENANCE' || enriched.blocking_ticket) {
      timeline.push({
        start_time: '00:00',
        end_time: '23:59',
        type: 'blocked',
        label: enriched.blocking_ticket
          ? `${enriched.blocking_ticket.id}: ${enriched.blocking_ticket.description}`
          : 'Scheduled maintenance',
      });
    }
    for (const bk of bookings) {
      timeline.push({
        start_time: bk.start_time,
        end_time: bk.end_time,
        type: 'booking',
        label: req.user.role === 'STUDENT' ? 'Reserved' : bk.purpose,
      });
    }

    const linkedTickets = db
      .prepare(
        `SELECT t.id, t.category, t.priority, t.status, t.description, t.created_at, u.name AS reporter_name
         FROM tickets t
         JOIN users u ON u.id = t.reporter_id
         WHERE t.room_id = ?
         ORDER BY t.created_at DESC`
      )
      .all(id);

    return res.json({
      ...enriched,
      timeline,
      linked_tickets: linkedTickets,
    });
  } catch (err) {
    return next(err);
  }
}

export function createRoom(req, res, next) {
  try {
    const db = getDb();
    const {
      building = 'Main Block',
      floor,
      room_code,
      capacity,
      facilities = [],
      status = 'AVAILABLE',
    } = req.body;

    const code = String(room_code).trim().toUpperCase();
    const dup = db.prepare(`SELECT id FROM rooms WHERE upper(room_code) = ?`).get(code);
    if (dup) {
      return next(conflictError(`Room ${code} already exists.`, 'ROOM_EXISTS'));
    }

    const id = `rm-${crypto.randomUUID().slice(0, 6)}`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO rooms (id, building, floor, room_code, capacity, facilities, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      String(building).trim(),
      Number(floor),
      code,
      Number(capacity),
      JSON.stringify(Array.isArray(facilities) ? facilities : []),
      status,
      now
    );

    const created = db.prepare(`SELECT * FROM rooms WHERE id = ?`).get(id);
    return res.status(201).json(enrichRoom(db, created, { viewerRole: req.user.role }));
  } catch (err) {
    return next(err);
  }
}

export function updateRoom(req, res, next) {
  try {
    const db = getDb();
    const { id } = req.params;
    const existing = db.prepare(`SELECT * FROM rooms WHERE id = ?`).get(id);
    if (!existing) {
      return next(notFoundError('Room not found'));
    }

    const { building, floor, room_code, capacity, facilities, status } = req.body;

    if (status === 'AVAILABLE') {
      const blocking = getBlockingTicket(db, id);
      if (blocking) {
        return next(
          conflictError(
            `Cannot mark ${existing.room_code} AVAILABLE while CRITICAL ticket ${blocking.id} is unresolved.`,
            'ROOM_BLOCKED'
          )
        );
      }
    }

    const nextCode = room_code !== undefined ? String(room_code).trim().toUpperCase() : existing.room_code;
    if (nextCode !== existing.room_code) {
      const dup = db
        .prepare(`SELECT id FROM rooms WHERE upper(room_code) = ? AND id != ?`)
        .get(nextCode, id);
      if (dup) {
        return next(conflictError(`Room ${nextCode} already exists.`, 'ROOM_EXISTS'));
      }
    }

    db.prepare(
      `UPDATE rooms
       SET building = ?, floor = ?, room_code = ?, capacity = ?, facilities = ?, status = ?
       WHERE id = ?`
    ).run(
      building !== undefined ? String(building).trim() : existing.building,
      floor !== undefined ? Number(floor) : existing.floor,
      nextCode,
      capacity !== undefined ? Number(capacity) : existing.capacity,
      facilities !== undefined
        ? JSON.stringify(Array.isArray(facilities) ? facilities : parseFacilities(existing.facilities))
        : existing.facilities,
      status !== undefined ? status : existing.status,
      id
    );

    const updated = db.prepare(`SELECT * FROM rooms WHERE id = ?`).get(id);
    return res.json(enrichRoom(db, updated, { viewerRole: req.user.role }));
  } catch (err) {
    return next(err);
  }
}

export function deleteRoom(req, res, next) {
  try {
    const db = getDb();
    const { id } = req.params;
    const existing = db.prepare(`SELECT * FROM rooms WHERE id = ?`).get(id);
    if (!existing) {
      return next(notFoundError('Room not found'));
    }

    const today = getTodayLocalDate();
    const nowTime = getCurrentLocalTime();

    const futureBooking = db
      .prepare(
        `SELECT id FROM bookings
         WHERE room_id = ? AND status = 'CONFIRMED'
           AND (date > ? OR (date = ? AND end_time > ?))
         LIMIT 1`
      )
      .get(id, today, today, nowTime);

    if (futureBooking) {
      return next(
        conflictError(
          'Cannot delete room while upcoming confirmed bookings exist. Cancel them first.',
          'ROOM_HAS_BOOKINGS'
        )
      );
    }

    const openTicket = db
      .prepare(`SELECT id FROM tickets WHERE room_id = ? AND status != 'RESOLVED' LIMIT 1`)
      .get(id);

    if (openTicket) {
      return next(
        conflictError(
          'Cannot delete room while unresolved maintenance tickets exist.',
          'ROOM_HAS_TICKETS'
        )
      );
    }

    db.prepare(`DELETE FROM rooms WHERE id = ?`).run(id);
    return res.json({ deleted: true, id });
  } catch (err) {
    return next(err);
  }
}
