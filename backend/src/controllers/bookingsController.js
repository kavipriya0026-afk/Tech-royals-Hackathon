import crypto from 'crypto';
import { getDb } from '../db/database.js';
import {
  conflictError,
  forbiddenError,
  notFoundError,
  validationError,
} from '../utils/errors.js';
import { MAX_BOOKING_HOURS } from '../utils/constants.js';
import {
  getCurrentLocalTime,
  getTodayLocalDate,
  isSlotInPast,
  isValidDate,
  isValidTime,
  minutesToTime,
  padTime,
  timeToMinutes,
} from '../utils/time.js';
import {
  findOverlappingBooking,
  getBlockingTicket,
  parseFacilities,
} from '../services/roomsService.js';

function formatBookingRow(row, viewerRole) {
  return {
    id: row.id,
    room_id: row.room_id,
    room_code: row.room_code,
    building: row.building,
    floor: row.floor,
    capacity: row.capacity,
    facilities: parseFacilities(row.facilities),
    user_id: row.user_id,
    user_name: viewerRole === 'STUDENT' && row.hide_name ? 'Reserved' : row.user_name,
    date: row.date,
    start_time: row.start_time,
    end_time: row.end_time,
    purpose: viewerRole === 'STUDENT' && row.hide_name ? 'Reserved session' : row.purpose,
    status: row.status,
    created_at: row.created_at,
    cancelled_at: row.cancelled_at || null,
  };
}

export function listBookings(req, res, next) {
  try {
    const db = getDb();
    const { status, user_id, room_id, date, mine } = req.query;

    const where = [];
    const params = [];
    const isRoomScheduleLookup = Boolean(room_id && date);

    if (req.user.role === 'ADMIN' && mine !== 'true') {
      if (user_id) {
        where.push('b.user_id = ?');
        params.push(user_id);
      }
    } else if (isRoomScheduleLookup) {
      // RoomDetailDrawer needs room bookings for a specific room + date
      where.push('b.room_id = ? AND b.date = ?');
      params.push(room_id, date);
    } else {
      where.push('b.user_id = ?');
      params.push(req.user.id);
    }

    if (room_id && !isRoomScheduleLookup) {
      where.push('b.room_id = ?');
      params.push(room_id);
    }
    if (date && !isRoomScheduleLookup) {
      where.push('b.date = ?');
      params.push(date);
    }
    if (status) {
      where.push('b.status = ?');
      params.push(String(status).toUpperCase());
    }

    const sql = `
      SELECT
        b.*,
        r.room_code, r.building, r.floor, r.capacity, r.facilities,
        u.name AS user_name
      FROM bookings b
      JOIN rooms r ON r.id = b.room_id
      JOIN users u ON u.id = b.user_id
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY b.date DESC, b.start_time DESC
    `;

    const rows = db.prepare(sql).all(...params);
    const result = rows.map((row) =>
      formatBookingRow(
        {
          ...row,
          hide_name: isRoomScheduleLookup && req.user.role === 'STUDENT' && row.user_id !== req.user.id,
        },
        req.user.role
      )
    );

    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

function buildSuggestions(db, requestedRoom, date, startTime, endTime) {
  const suggestions = [];
  const duration = timeToMinutes(endTime) - timeToMinutes(startTime);

  // 1. Other rooms free for the same time with capacity >= requested room's capacity
  const candidateRooms = db
    .prepare(
      `SELECT * FROM rooms
       WHERE id != ? AND status != 'MAINTENANCE' AND capacity >= ?
       ORDER BY CASE WHEN floor = ? THEN 0 ELSE 1 END, capacity ASC, room_code ASC`
    )
    .all(requestedRoom.id, requestedRoom.capacity, requestedRoom.floor);

  for (const cand of candidateRooms) {
    if (suggestions.length >= 3) break;
    if (getBlockingTicket(db, cand.id)) continue;
    const clash = findOverlappingBooking(db, cand.id, date, startTime, endTime);
    if (!clash) {
      suggestions.push({
        room: {
          id: cand.id,
          room_code: cand.room_code,
          floor: cand.floor,
          capacity: cand.capacity,
          facilities: parseFacilities(cand.facilities),
        },
        start_time: startTime,
        end_time: endTime,
      });
    }
  }

  // 2. Nearest free slots in the same room before/after requested time
  if (suggestions.length < 3) {
    const reqStartMin = timeToMinutes(startTime);
    const offsets = [];
    for (let step = 30; step <= 360; step += 30) {
      offsets.push(reqStartMin + step);
      offsets.push(reqStartMin - step);
    }

    for (const candStart of offsets) {
      if (suggestions.length >= 3) break;
      const candEnd = candStart + duration;
      if (candStart < 8 * 60 || candEnd > 20 * 60) continue;

      const sStr = minutesToTime(candStart);
      const eStr = minutesToTime(candEnd);
      if (isSlotInPast(date, sStr)) continue;

      const clash = findOverlappingBooking(db, requestedRoom.id, date, sStr, eStr);
      if (!clash) {
        suggestions.push({
          room: {
            id: requestedRoom.id,
            room_code: requestedRoom.room_code,
            floor: requestedRoom.floor,
            capacity: requestedRoom.capacity,
            facilities: parseFacilities(requestedRoom.facilities),
          },
          start_time: sStr,
          end_time: eStr,
        });
      }
    }
  }

  return suggestions;
}

export function createBooking(req, res, next) {
  try {
    const db = getDb();
    const { room_id, date, purpose } = req.body;
    const start_time = padTime(req.body.start_time);
    const end_time = padTime(req.body.end_time);

    if (!isValidDate(date)) {
      return next(validationError('Date must be in YYYY-MM-DD format.'));
    }
    if (!isValidTime(start_time) || !isValidTime(end_time)) {
      return next(validationError('start_time and end_time must be in HH:MM format.'));
    }

    const startMin = timeToMinutes(start_time);
    const endMin = timeToMinutes(end_time);
    if (endMin <= startMin) {
      return next(validationError('end_time must be after start_time.'));
    }

    if (isSlotInPast(date, start_time)) {
      return next(validationError('Cannot create a booking in the past.'));
    }

    const maxHours = MAX_BOOKING_HOURS[req.user.role] || 2;
    const durationHours = (endMin - startMin) / 60;
    if (durationHours > maxHours) {
      return next(
        validationError(
          `${req.user.role} accounts may book at most ${maxHours} hours per reservation.`
        )
      );
    }

    const created = db.transaction(() => {
      const room = db.prepare(`SELECT * FROM rooms WHERE id = ?`).get(room_id);
      if (!room) {
        throw notFoundError('Classroom not found');
      }

      const blocking = getBlockingTicket(db, room.id);
      if (room.status === 'MAINTENANCE' || blocking) {
        throw conflictError(
          `${room.room_code} is currently blocked for maintenance${
            blocking ? ` (${blocking.id}: ${blocking.priority})` : ''
          }.`,
          'ROOM_BLOCKED'
        );
      }

      const clashing = findOverlappingBooking(db, room.id, date, start_time, end_time);
      if (clashing) {
        const suggestions = buildSuggestions(db, room, date, start_time, end_time);
        const displayName = req.user.role === 'STUDENT' ? 'Another campus user' : clashing.user_name;
        throw conflictError('Room already booked for this slot', 'BOOKING_CONFLICT', {
          conflict: {
            booking: {
              id: clashing.id,
              room_code: room.room_code,
              date: clashing.date,
              start_time: clashing.start_time,
              end_time: clashing.end_time,
              purpose: req.user.role === 'STUDENT' ? 'Scheduled session' : clashing.purpose,
              booked_by: displayName,
              user_name: displayName,
            },
          },
          suggestions,
        });
      }

      const id = `bk-${crypto.randomUUID().slice(0, 8)}`;
      const now = new Date().toISOString();

      db.prepare(
        `INSERT INTO bookings (id, room_id, user_id, date, start_time, end_time, purpose, status, created_at, cancelled_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', ?, NULL)`
      ).run(id, room.id, req.user.id, date, start_time, end_time, purpose.trim(), now);

      return db
        .prepare(
          `SELECT b.*, r.room_code, r.building, r.floor, r.capacity, r.facilities, u.name AS user_name
           FROM bookings b
           JOIN rooms r ON r.id = b.room_id
           JOIN users u ON u.id = b.user_id
           WHERE b.id = ?`
        )
        .get(id);
    })();

    return res.status(201).json(formatBookingRow(created, req.user.role));
  } catch (err) {
    return next(err);
  }
}

export function cancelBooking(req, res, next) {
  try {
    const db = getDb();
    const { id } = req.params;

    const booking = db.prepare(`SELECT * FROM bookings WHERE id = ?`).get(id);
    if (!booking) {
      return next(notFoundError('Booking not found'));
    }

    if (req.user.role !== 'ADMIN' && booking.user_id !== req.user.id) {
      return next(forbiddenError('You can only cancel your own bookings'));
    }

    if (booking.status === 'CANCELLED') {
      return next(conflictError('Booking is already cancelled.', 'INVALID_TRANSITION'));
    }

    const today = getTodayLocalDate();
    const nowTime = getCurrentLocalTime();
    if (booking.date < today || (booking.date === today && booking.end_time <= nowTime)) {
      return next(conflictError('Past bookings cannot be cancelled.', 'INVALID_TRANSITION'));
    }

    const now = new Date().toISOString();
    db.prepare(`UPDATE bookings SET status = 'CANCELLED', cancelled_at = ? WHERE id = ?`).run(
      now,
      id
    );

    const updated = db
      .prepare(
        `SELECT b.*, r.room_code, r.building, r.floor, r.capacity, r.facilities, u.name AS user_name
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         JOIN users u ON u.id = b.user_id
         WHERE b.id = ?`
      )
      .get(id);

    return res.json(formatBookingRow(updated, req.user.role));
  } catch (err) {
    return next(err);
  }
}
