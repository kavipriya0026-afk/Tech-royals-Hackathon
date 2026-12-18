import {
  addMinutes,
  getCurrentLocalTime,
  getTodayLocalDate,
  padTime,
} from '../utils/time.js';

export function parseFacilities(raw) {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getBlockingTicket(db, roomId) {
  return (
    db
      .prepare(
        `SELECT id, category, priority, description
         FROM tickets
         WHERE room_id = ? AND priority = 'CRITICAL' AND status != 'RESOLVED'
         ORDER BY created_at DESC
         LIMIT 1`
      )
      .get(roomId) || null
  );
}

export function findOverlappingBooking(db, roomId, date, startTime, endTime) {
  return (
    db
      .prepare(
        `SELECT b.*, u.name AS user_name
         FROM bookings b
         JOIN users u ON u.id = b.user_id
         WHERE b.room_id = ?
           AND b.date = ?
           AND b.status = 'CONFIRMED'
           AND ? < b.end_time
           AND ? > b.start_time
         ORDER BY b.start_time ASC
         LIMIT 1`
      )
      .get(roomId, date, padTime(startTime), padTime(endTime)) || null
  );
}

export function enrichRoom(db, roomRow, { date, startTime, endTime, viewerRole } = {}) {
  const targetDate = date || getTodayLocalDate();
  const targetStart = padTime(startTime || getCurrentLocalTime());
  const targetEnd = padTime(endTime || addMinutes(targetStart, 60));

  const facilities = parseFacilities(roomRow.facilities);
  const blockingTicket = getBlockingTicket(db, roomRow.id);
  const isMaintenance = roomRow.status === 'MAINTENANCE' || Boolean(blockingTicket);
  const overlapping = isMaintenance
    ? null
    : findOverlappingBooking(db, roomRow.id, targetDate, targetStart, targetEnd);

  let slotStatus = 'AVAILABLE';
  if (isMaintenance) {
    slotStatus = 'MAINTENANCE';
  } else if (overlapping) {
    slotStatus = 'BOOKED';
  }

  return {
    id: roomRow.id,
    building: roomRow.building,
    floor: roomRow.floor,
    room_code: roomRow.room_code,
    capacity: roomRow.capacity,
    facilities,
    status: roomRow.status,
    slot_status: slotStatus,
    blocking_ticket: blockingTicket,
    active_booking: overlapping
      ? {
          id: overlapping.id,
          start_time: overlapping.start_time,
          end_time: overlapping.end_time,
          user_name: viewerRole === 'STUDENT' ? 'Reserved' : overlapping.user_name,
        }
      : null,
  };
}
