import { getDb } from '../db/database.js';
import { addMinutes, getCurrentLocalTime, getTodayLocalDate, timeToMinutes } from '../utils/time.js';
import { enrichRoom } from '../services/roomsService.js';

function escapeCsvCell(val) {
  const str = val === null || val === undefined ? '' : String(val);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsv(rows) {
  if (!rows || rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => headers.map((h) => escapeCsvCell(r[h])).join(',')),
  ];
  return lines.join('\r\n');
}

export function getDashboardSummary(req, res, next) {
  try {
    const db = getDb();
    const today = getTodayLocalDate();
    const nowTime = getCurrentLocalTime();
    const endWindow = addMinutes(nowTime, 60);

    const allRooms = db.prepare(`SELECT * FROM rooms ORDER BY floor ASC, room_code ASC`).all();
    const enrichedRooms = allRooms.map((r) =>
      enrichRoom(db, r, {
        date: today,
        startTime: nowTime,
        endTime: endWindow,
        viewerRole: req.user.role,
      })
    );

    const availableNow = enrichedRooms.filter((r) => r.slot_status === 'AVAILABLE').length;
    const criticalBlockedRooms = enrichedRooms.filter(
      (r) => r.slot_status === 'MAINTENANCE' || Boolean(r.blocking_ticket)
    ).length;

    const activeBookingsTodayRow = db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM bookings WHERE date = ? AND status = 'CONFIRMED'`
      )
      .get(today);

    const openTicketsRow = db
      .prepare(`SELECT COUNT(*) AS cnt FROM tickets WHERE status != 'RESOLVED'`)
      .get();

    const floors = Array.from(new Set(enrichedRooms.map((r) => r.floor))).sort((a, b) => a - b);
    const floorHealth = floors.map((fl) => {
      const fRooms = enrichedRooms.filter((r) => r.floor === fl);
      return {
        floor: fl,
        total: fRooms.length,
        available: fRooms.filter((r) => r.slot_status === 'AVAILABLE').length,
        booked: fRooms.filter((r) => r.slot_status === 'BOOKED').length,
        maintenance: fRooms.filter((r) => r.slot_status === 'MAINTENANCE').length,
      };
    });

    // Role-scoped feeds
    let recentBookings;
    if (req.user.role === 'ADMIN') {
      recentBookings = db
        .prepare(
          `SELECT b.*, r.room_code, r.building, r.floor, u.name AS user_name
           FROM bookings b
           JOIN rooms r ON r.id = b.room_id
           JOIN users u ON u.id = b.user_id
           ORDER BY b.date DESC, b.start_time DESC
           LIMIT 5`
        )
        .all();
    } else {
      recentBookings = db
        .prepare(
          `SELECT b.*, r.room_code, r.building, r.floor, u.name AS user_name
           FROM bookings b
           JOIN rooms r ON r.id = b.room_id
           JOIN users u ON u.id = b.user_id
           WHERE b.user_id = ?
           ORDER BY b.date DESC, b.start_time DESC
           LIMIT 5`
        )
        .all(req.user.id);
    }

    let openTicketsPreview;
    if (req.user.role === 'ADMIN') {
      openTicketsPreview = db
        .prepare(
          `SELECT t.*, r.room_code, r.building, r.floor, u.name AS reporter_name
           FROM tickets t
           JOIN rooms r ON r.id = t.room_id
           JOIN users u ON u.id = t.reporter_id
           WHERE t.status != 'RESOLVED'
           ORDER BY t.created_at DESC
           LIMIT 5`
        )
        .all();
    } else if (req.user.role === 'STAFF') {
      openTicketsPreview = db
        .prepare(
          `SELECT t.*, r.room_code, r.building, r.floor, u.name AS reporter_name
           FROM tickets t
           JOIN rooms r ON r.id = t.room_id
           JOIN users u ON u.id = t.reporter_id
           WHERE t.status != 'RESOLVED'
           ORDER BY CASE WHEN t.assigned_staff_id = ? THEN 0 ELSE 1 END, t.created_at DESC
           LIMIT 5`
        )
        .all(req.user.id);
    } else {
      openTicketsPreview = db
        .prepare(
          `SELECT t.*, r.room_code, r.building, r.floor, u.name AS reporter_name
           FROM tickets t
           JOIN rooms r ON r.id = t.room_id
           JOIN users u ON u.id = t.reporter_id
           WHERE t.reporter_id = ? AND t.status != 'RESOLVED'
           ORDER BY t.created_at DESC
           LIMIT 5`
        )
        .all(req.user.id);
    }

    let myStats = {};
    if (req.user.role === 'STUDENT' || req.user.role === 'FACULTY') {
      const totalBookings = db
        .prepare(`SELECT COUNT(*) AS cnt FROM bookings WHERE user_id = ?`)
        .get(req.user.id).cnt;
      const upcomingBookings = db
        .prepare(
          `SELECT COUNT(*) AS cnt FROM bookings
           WHERE user_id = ? AND status = 'CONFIRMED' AND (date > ? OR (date = ? AND end_time > ?))`
        )
        .get(req.user.id, today, today, nowTime).cnt;
      const ticketsReported = db
        .prepare(`SELECT COUNT(*) AS cnt FROM tickets WHERE reporter_id = ?`)
        .get(req.user.id).cnt;
      const ticketsResolved = db
        .prepare(`SELECT COUNT(*) AS cnt FROM tickets WHERE reporter_id = ? AND status = 'RESOLVED'`)
        .get(req.user.id).cnt;
      myStats = {
        total_bookings: totalBookings,
        upcoming_bookings: upcomingBookings,
        tickets_reported: ticketsReported,
        tickets_resolved: ticketsResolved,
      };
    } else if (req.user.role === 'STAFF') {
      const assigned = db
        .prepare(
          `SELECT COUNT(*) AS cnt FROM tickets WHERE assigned_staff_id = ? AND status = 'ASSIGNED'`
        )
        .get(req.user.id).cnt;
      const inProgress = db
        .prepare(
          `SELECT COUNT(*) AS cnt FROM tickets WHERE assigned_staff_id = ? AND status = 'IN_PROGRESS'`
        )
        .get(req.user.id).cnt;
      const resolved = db
        .prepare(
          `SELECT COUNT(*) AS cnt FROM tickets WHERE assigned_staff_id = ? AND status = 'RESOLVED'`
        )
        .get(req.user.id).cnt;
      myStats = { assigned, in_progress: inProgress, resolved };
    } else {
      const totalUsers = db.prepare(`SELECT COUNT(*) AS cnt FROM users`).get().cnt;
      const totalBookings = db.prepare(`SELECT COUNT(*) AS cnt FROM bookings`).get().cnt;
      const totalTickets = db.prepare(`SELECT COUNT(*) AS cnt FROM tickets`).get().cnt;
      const resolvedTickets = db
        .prepare(`SELECT COUNT(*) AS cnt FROM tickets WHERE status = 'RESOLVED'`)
        .get().cnt;
      myStats = {
        total_users: totalUsers,
        total_bookings: totalBookings,
        total_tickets: totalTickets,
        resolved_tickets: resolvedTickets,
      };
    }

    const activeTodayCount = activeBookingsTodayRow?.cnt || 0;
    const openTicketsCount = openTicketsRow?.cnt || 0;

    return res.json({
      kpis: {
        total_rooms: enrichedRooms.length,
        available_now: availableNow,
        active_bookings_today: activeTodayCount,
        open_tickets: openTicketsCount,
        critical_blocked_rooms: criticalBlockedRooms,
        // Frontend camelCase aliases
        totalRooms: enrichedRooms.length,
        availableNow,
        activeBookingsToday: activeTodayCount,
        openTickets: openTicketsCount,
        criticalBlockedRooms,
      },
      floor_health: floorHealth,
      floorHealth,
      recent_bookings: recentBookings,
      recentBookings,
      open_tickets_preview: openTicketsPreview,
      openTicketsPreview,
      profile: {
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
      my_stats: myStats,
    });
  } catch (err) {
    return next(err);
  }
}

export function getAnalytics(req, res, next) {
  try {
    const db = getDb();
    const rooms = db.prepare(`SELECT * FROM rooms ORDER BY floor ASC`).all();
    const bookings = db
      .prepare(
        `SELECT b.*, r.room_code, r.building, r.floor, u.name AS user_name
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         JOIN users u ON u.id = b.user_id
         ORDER BY b.date DESC, b.start_time DESC`
      )
      .all();
    const tickets = db
      .prepare(
        `SELECT t.*, r.room_code, r.building, r.floor,
                rep.name AS reporter_name, stf.name AS assigned_staff_name
         FROM tickets t
         JOIN rooms r ON r.id = t.room_id
         JOIN users rep ON rep.id = t.reporter_id
         LEFT JOIN users stf ON stf.id = t.assigned_staff_id
         ORDER BY t.created_at DESC`
      )
      .all();

    const floors = Array.from(new Set(rooms.map((r) => r.floor))).sort((a, b) => a - b);
    const utilizationByFloor = floors.map((fl) => {
      const floorRooms = rooms.filter((r) => r.floor === fl);
      const floorBookings = bookings.filter((b) => b.floor === fl && b.status === 'CONFIRMED');
      const bookedHours = floorBookings.reduce((sum, b) => {
        const diff = (timeToMinutes(b.end_time) - timeToMinutes(b.start_time)) / 60;
        return sum + Math.max(0, diff);
      }, 0);
      const totalHours = Math.max(1, floorRooms.length * 10);
      const percent = Math.min(100, Math.round((bookedHours / totalHours) * 100));
      return {
        floor: fl,
        label: `Floor ${fl}`,
        booked_hours: Number(bookedHours.toFixed(1)),
        total_hours: totalHours,
        percent,
        utilizationPct: percent,
      };
    });

    const catMap = {};
    for (const t of tickets) {
      catMap[t.category] = (catMap[t.category] || 0) + 1;
    }
    const ticketsByCategory = Object.entries(catMap).map(([category, count]) => ({
      category,
      count,
    }));

    const ticketsByPriority = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((priority) => ({
      priority,
      count: tickets.filter((t) => t.priority === priority).length,
    }));

    const staffList = db
      .prepare(`SELECT id, name, email, role, department FROM users WHERE role = 'STAFF' ORDER BY name ASC`)
      .all();

    const staffWorkload = staffList.map((staff) => {
      const assigned = tickets.filter((t) => t.assigned_staff_id === staff.id);
      const openCount = assigned.filter((t) => t.status === 'OPEN' || t.status === 'ASSIGNED').length;
      const inProgressCount = assigned.filter((t) => t.status === 'IN_PROGRESS').length;
      const resolvedCount = assigned.filter((t) => t.status === 'RESOLVED').length;
      return {
        staff_id: staff.id,
        id: staff.id,
        name: staff.name,
        department: staff.department,
        open: openCount + inProgressCount,
        in_progress: inProgressCount,
        resolved: resolvedCount,
      };
    });

    const resolvedTickets = tickets.filter((t) => t.status === 'RESOLVED');
    let avgResolutionHours = 0;
    if (resolvedTickets.length > 0) {
      const totalHrs = resolvedTickets.reduce((acc, t) => {
        const ms = new Date(t.updated_at).getTime() - new Date(t.created_at).getTime();
        return acc + Math.max(0.5, ms / (1000 * 60 * 60));
      }, 0);
      avgResolutionHours = Number((totalHrs / resolvedTickets.length).toFixed(1));
    }

    const activeBookingsCount = bookings.filter((b) => b.status === 'CONFIRMED').length;
    const unassignedQueue = tickets.filter(
      (t) => !t.assigned_staff_id && t.status !== 'RESOLVED'
    );
    const avgUtilizationPct = utilizationByFloor.length
      ? Math.round(
          utilizationByFloor.reduce((acc, f) => acc + f.percent, 0) / utilizationByFloor.length
        )
      : 0;

    return res.json({
      utilization_by_floor: utilizationByFloor,
      tickets_by_category: ticketsByCategory,
      tickets_by_priority: ticketsByPriority,
      staff_workload: staffWorkload,
      totals: {
        total_rooms: rooms.length,
        total_bookings: activeBookingsCount,
        total_tickets: tickets.length,
        unassigned_tickets: unassignedQueue.length,
        avg_utilization_pct: avgUtilizationPct,
        avg_resolution_hours: avgResolutionHours,
      },
      // Existing frontend compatibility fields
      kpis: {
        avgUtilizationPct,
        avgResolutionHours,
        totalBookings: activeBookingsCount,
        unassignedTickets: unassignedQueue.length,
      },
      utilizationByFloor,
      ticketsByCategory,
      priorityCounts: ticketsByPriority,
      staffWorkload,
      unassignedQueue,
      staffList,
      rawBookings: bookings,
      rawTickets: tickets,
    });
  } catch (err) {
    return next(err);
  }
}

export function exportBookingsCsv(_req, res, next) {
  try {
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT b.id, r.room_code, r.building, r.floor, b.date, b.start_time, b.end_time,
                u.name AS user_name, u.email AS user_email, b.purpose, b.status, b.created_at
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         JOIN users u ON u.id = b.user_id
         ORDER BY b.date DESC, b.start_time DESC`
      )
      .all();

    const csv = toCsv(rows);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="campusflow-bookings.csv"');
    return res.status(200).send(csv);
  } catch (err) {
    return next(err);
  }
}

export function exportTicketsCsv(_req, res, next) {
  try {
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT t.id, r.room_code, r.building, r.floor, t.category, t.priority, t.status,
                rep.name AS reporter, COALESCE(stf.name, 'Unassigned') AS assigned_staff,
                t.description, t.resolution_note, t.created_at, t.updated_at
         FROM tickets t
         JOIN rooms r ON r.id = t.room_id
         JOIN users rep ON rep.id = t.reporter_id
         LEFT JOIN users stf ON stf.id = t.assigned_staff_id
         ORDER BY t.created_at DESC`
      )
      .all();

    const csv = toCsv(rows);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="campusflow-tickets.csv"');
    return res.status(200).send(csv);
  } catch (err) {
    return next(err);
  }
}
