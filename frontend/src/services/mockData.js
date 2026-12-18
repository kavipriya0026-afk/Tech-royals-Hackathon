import { addDays, format, subDays } from 'date-fns';
import { DEMO_ACCOUNTS } from '../utils/constants';
import { timeToMinutes } from '../utils/formatters';

const today = format(new Date(), 'yyyy-MM-dd');
const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd');
const nextWeek = format(addDays(new Date(), 4), 'yyyy-MM-dd');
const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');
const twoDaysAgo = format(subDays(new Date(), 2), 'yyyy-MM-dd');

const SAMPLE_ISSUE_SVG_1 =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <rect width="640" height="400" fill="#F1F5F9"/>
      <rect x="40" y="40" width="560" height="320" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
      <rect x="190" y="85" width="260" height="145" rx="8" fill="#1E293B"/>
      <path d="M235 160 L300 120 L345 165 L405 110" stroke="#F59E0B" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="405" cy="110" r="10" fill="#EF4444"/>
      <text x="320" y="275" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="600" fill="#0F172A">Ceiling Projector — Dim Lamp Warning</text>
      <text x="320" y="305" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#64748B">Room A-102 · Captured on CampusFlow Mobile</text>
    </svg>`
  );

const SAMPLE_ISSUE_SVG_2 =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <rect width="640" height="400" fill="#FEF2F2"/>
      <rect x="40" y="40" width="560" height="320" rx="12" fill="#FFFFFF" stroke="#FECACA" stroke-width="2"/>
      <rect x="210" y="75" width="220" height="150" rx="10" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
      <line x1="230" y1="115" x2="410" y2="115" stroke="#64748B" stroke-width="4"/>
      <line x1="230" y1="138" x2="410" y2="138" stroke="#64748B" stroke-width="4"/>
      <line x1="230" y1="161" x2="410" y2="161" stroke="#64748B" stroke-width="4"/>
      <path d="M320 90 L345 140 L315 140 L335 190" stroke="#DC2626" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="320" y="275" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="600" fill="#991B1B">HVAC Panel Breaker Trip &amp; Sparking</text>
      <text x="320" y="305" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#64748B">Room A-203 · Auto-Locked Until Cleared</text>
    </svg>`
  );

export const mockUsers = [
  ...DEMO_ACCOUNTS.map((acc, idx) => ({
    id: `usr-${idx + 1}`,
    name: acc.name,
    email: acc.email,
    password: acc.password,
    role: acc.role,
    department: acc.department,
  })),
  {
    id: 'usr-5',
    name: 'Sanjay Verma',
    email: 'sanjay.staff@campus.edu',
    password: 'demo123',
    role: 'STAFF',
    department: 'Electrical & HVAC Ops',
  },
];

let roomsStore = [
  {
    id: 'rm-101',
    building: 'Academic Block A',
    floor: 1,
    room_code: 'A-101',
    capacity: 60,
    facilities: ['Projector', 'AC', 'Mic/Audio'],
    status: 'AVAILABLE',
  },
  {
    id: 'rm-102',
    building: 'Academic Block A',
    floor: 1,
    room_code: 'A-102',
    capacity: 40,
    facilities: ['Projector', 'AC'],
    status: 'AVAILABLE',
  },
  {
    id: 'rm-103',
    building: 'Academic Block A',
    floor: 1,
    room_code: 'A-103',
    capacity: 120,
    facilities: ['Projector', 'AC', 'Smartboard', 'Mic/Audio'],
    status: 'AVAILABLE',
  },
  {
    id: 'rm-104',
    building: 'Academic Block A',
    floor: 1,
    room_code: 'A-104',
    capacity: 30,
    facilities: ['Smartboard', 'AC'],
    status: 'AVAILABLE',
  },
  {
    id: 'rm-105',
    building: 'Academic Block A',
    floor: 1,
    room_code: 'A-105',
    capacity: 24,
    facilities: ['AC'],
    status: 'MAINTENANCE',
  },
  {
    id: 'rm-201',
    building: 'Academic Block A',
    floor: 2,
    room_code: 'A-201',
    capacity: 45,
    facilities: ['Projector', 'AC', 'Smartboard'],
    status: 'AVAILABLE',
  },
  {
    id: 'rm-202',
    building: 'Academic Block A',
    floor: 2,
    room_code: 'A-202',
    capacity: 60,
    facilities: ['Lab PCs', 'Projector', 'AC'],
    status: 'AVAILABLE',
  },
  {
    id: 'rm-203',
    building: 'Academic Block A',
    floor: 2,
    room_code: 'A-203',
    capacity: 50,
    facilities: ['Projector', 'AC', 'Mic/Audio'],
    status: 'MAINTENANCE',
  },
  {
    id: 'rm-204',
    building: 'Academic Block A',
    floor: 2,
    room_code: 'A-204',
    capacity: 36,
    facilities: ['Lab PCs', 'AC'],
    status: 'AVAILABLE',
  },
  {
    id: 'rm-205',
    building: 'Academic Block A',
    floor: 2,
    room_code: 'A-205',
    capacity: 80,
    facilities: ['Projector', 'AC', 'Smartboard', 'Mic/Audio'],
    status: 'AVAILABLE',
  },
  {
    id: 'rm-301',
    building: 'Academic Block A',
    floor: 3,
    room_code: 'A-301',
    capacity: 30,
    facilities: ['Smartboard', 'AC'],
    status: 'AVAILABLE',
  },
  {
    id: 'rm-302',
    building: 'Academic Block A',
    floor: 3,
    room_code: 'A-302',
    capacity: 50,
    facilities: ['Projector', 'Lab PCs', 'AC'],
    status: 'AVAILABLE',
  },
  {
    id: 'rm-303',
    building: 'Academic Block A',
    floor: 3,
    room_code: 'A-303',
    capacity: 90,
    facilities: ['Projector', 'AC', 'Smartboard', 'Mic/Audio'],
    status: 'AVAILABLE',
  },
  {
    id: 'rm-304',
    building: 'Academic Block A',
    floor: 3,
    room_code: 'A-304',
    capacity: 25,
    facilities: ['Projector'],
    status: 'AVAILABLE',
  },
];

let bookingsStore = [
  {
    id: 'bk-1001',
    room_id: 'rm-101',
    room_code: 'A-101',
    building: 'Academic Block A',
    floor: 1,
    capacity: 60,
    facilities: ['Projector', 'AC', 'Mic/Audio'],
    user_id: 'usr-2',
    user_name: 'Dr. Priya Nair',
    user_role: 'FACULTY',
    date: today,
    start_time: '10:00',
    end_time: '12:00',
    purpose: 'CS301 Algorithms Mid-Term Review',
    status: 'CONFIRMED',
    created_at: `${yesterday}T09:15:00Z`,
  },
  {
    id: 'bk-1002',
    room_id: 'rm-103',
    room_code: 'A-103',
    building: 'Academic Block A',
    floor: 1,
    capacity: 120,
    facilities: ['Projector', 'AC', 'Smartboard', 'Mic/Audio'],
    user_id: 'usr-2',
    user_name: 'Dr. Priya Nair',
    user_role: 'FACULTY',
    date: today,
    start_time: '14:00',
    end_time: '16:00',
    purpose: 'Embedded Systems Guest Lecture',
    status: 'CONFIRMED',
    created_at: `${yesterday}T11:30:00Z`,
  },
  {
    id: 'bk-1003',
    room_id: 'rm-201',
    room_code: 'A-201',
    building: 'Academic Block A',
    floor: 2,
    capacity: 45,
    facilities: ['Projector', 'AC', 'Smartboard'],
    user_id: 'usr-1',
    user_name: 'Aarav Sharma',
    user_role: 'STUDENT',
    date: today,
    start_time: '15:00',
    end_time: '17:00',
    purpose: 'Robotics Club Design Sprint',
    status: 'CONFIRMED',
    created_at: `${yesterday}T16:40:00Z`,
  },
  {
    id: 'bk-1004',
    room_id: 'rm-202',
    room_code: 'A-202',
    building: 'Academic Block A',
    floor: 2,
    capacity: 60,
    facilities: ['Lab PCs', 'Projector', 'AC'],
    user_id: 'usr-1',
    user_name: 'Aarav Sharma',
    user_role: 'STUDENT',
    date: tomorrow,
    start_time: '09:00',
    end_time: '11:00',
    purpose: 'Hackathon Team Dry Run',
    status: 'CONFIRMED',
    created_at: `${today}T08:00:00Z`,
  },
  {
    id: 'bk-1005',
    room_id: 'rm-303',
    room_code: 'A-303',
    building: 'Academic Block A',
    floor: 3,
    capacity: 90,
    facilities: ['Projector', 'AC', 'Smartboard', 'Mic/Audio'],
    user_id: 'usr-4',
    user_name: 'Meera Deshmukh',
    user_role: 'ADMIN',
    date: nextWeek,
    start_time: '11:00',
    end_time: '13:00',
    purpose: 'Department Accreditation Briefing',
    status: 'CONFIRMED',
    created_at: `${yesterday}T14:00:00Z`,
  },
  {
    id: 'bk-1006',
    room_id: 'rm-104',
    room_code: 'A-104',
    building: 'Academic Block A',
    floor: 1,
    capacity: 30,
    facilities: ['Smartboard', 'AC'],
    user_id: 'usr-1',
    user_name: 'Aarav Sharma',
    user_role: 'STUDENT',
    date: yesterday,
    start_time: '13:00',
    end_time: '15:00',
    purpose: 'Database Study Group',
    status: 'COMPLETED',
    created_at: `${twoDaysAgo}T10:15:00Z`,
  },
  {
    id: 'bk-1007',
    room_id: 'rm-301',
    room_code: 'A-301',
    building: 'Academic Block A',
    floor: 3,
    capacity: 30,
    facilities: ['Smartboard', 'AC'],
    user_id: 'usr-2',
    user_name: 'Dr. Priya Nair',
    user_role: 'FACULTY',
    date: twoDaysAgo,
    start_time: '10:00',
    end_time: '12:00',
    purpose: 'Signals & Systems Tutorial',
    status: 'COMPLETED',
    created_at: `${twoDaysAgo}T07:20:00Z`,
  },
  {
    id: 'bk-1008',
    room_id: 'rm-204',
    room_code: 'A-204',
    building: 'Academic Block A',
    floor: 2,
    capacity: 36,
    facilities: ['Lab PCs', 'AC'],
    user_id: 'usr-1',
    user_name: 'Aarav Sharma',
    user_role: 'STUDENT',
    date: tomorrow,
    start_time: '14:00',
    end_time: '15:00',
    purpose: 'Compiler Lab Practice',
    status: 'CANCELLED',
    created_at: `${yesterday}T18:05:00Z`,
  },
];

let ticketsStore = [
  {
    id: 'TKT-401',
    room_id: 'rm-203',
    room_code: 'A-203',
    building: 'Academic Block A',
    floor: 2,
    category: 'Electrical',
    priority: 'CRITICAL',
    status: 'IN_PROGRESS',
    description:
      'Main HVAC distribution breaker tripped twice with visible sparking near ceiling conduit. Room must remain locked.',
    photo_url: SAMPLE_ISSUE_SVG_2,
    reporter_id: 'usr-2',
    reporter_name: 'Dr. Priya Nair',
    reporter_email: 'faculty@campus.edu',
    assigned_staff_id: 'usr-3',
    assigned_staff_name: 'Rohan Kulkarni',
    resolution_note: 'Isolated branch circuit; awaiting replacement relay module.',
    created_at: `${today}T07:45:00Z`,
    updated_at: `${today}T09:10:00Z`,
    history: [
      {
        status: 'OPEN',
        note: 'Ticket reported with CRITICAL severity — room locked automatically.',
        actor: 'Dr. Priya Nair',
        timestamp: `${today}T07:45:00Z`,
      },
      {
        status: 'ASSIGNED',
        note: 'Assigned to Rohan Kulkarni by Campus Operations.',
        actor: 'Meera Deshmukh',
        timestamp: `${today}T08:05:00Z`,
      },
      {
        status: 'IN_PROGRESS',
        note: 'Isolated branch circuit; awaiting replacement relay module.',
        actor: 'Rohan Kulkarni',
        timestamp: `${today}T09:10:00Z`,
      },
    ],
  },
  {
    id: 'TKT-402',
    room_id: 'rm-105',
    room_code: 'A-105',
    building: 'Academic Block A',
    floor: 1,
    category: 'AC/HVAC',
    priority: 'HIGH',
    status: 'ASSIGNED',
    description:
      'Split AC unit leaking condensate onto front bench row and thermostat panel unresponsive.',
    photo_url: null,
    reporter_id: 'usr-1',
    reporter_name: 'Aarav Sharma',
    reporter_email: 'student@campus.edu',
    assigned_staff_id: 'usr-3',
    assigned_staff_name: 'Rohan Kulkarni',
    resolution_note: '',
    created_at: `${yesterday}T15:20:00Z`,
    updated_at: `${yesterday}T16:00:00Z`,
    history: [
      {
        status: 'OPEN',
        note: 'Ticket submitted by Aarav Sharma.',
        actor: 'Aarav Sharma',
        timestamp: `${yesterday}T15:20:00Z`,
      },
      {
        status: 'ASSIGNED',
        note: 'Assigned to Rohan Kulkarni.',
        actor: 'Meera Deshmukh',
        timestamp: `${yesterday}T16:00:00Z`,
      },
    ],
  },
  {
    id: 'TKT-403',
    room_id: 'rm-102',
    room_code: 'A-102',
    building: 'Academic Block A',
    floor: 1,
    category: 'Projector/AV',
    priority: 'MEDIUM',
    status: 'OPEN',
    description:
      'Ceiling projector lamp shows dim-bulb warning and HDMI port on podium loses signal intermittently.',
    photo_url: SAMPLE_ISSUE_SVG_1,
    reporter_id: 'usr-1',
    reporter_name: 'Aarav Sharma',
    reporter_email: 'student@campus.edu',
    assigned_staff_id: null,
    assigned_staff_name: null,
    resolution_note: '',
    created_at: `${today}T08:30:00Z`,
    updated_at: `${today}T08:30:00Z`,
    history: [
      {
        status: 'OPEN',
        note: 'Issue reported with photo attachment.',
        actor: 'Aarav Sharma',
        timestamp: `${today}T08:30:00Z`,
      },
    ],
  },
  {
    id: 'TKT-404',
    room_id: 'rm-302',
    room_code: 'A-302',
    building: 'Academic Block A',
    floor: 3,
    category: 'Plumbing',
    priority: 'HIGH',
    status: 'OPEN',
    description:
      'Water seepage noticed near lab rear sink drain line; floor mat damp near server rack.',
    photo_url: null,
    reporter_id: 'usr-2',
    reporter_name: 'Dr. Priya Nair',
    reporter_email: 'faculty@campus.edu',
    assigned_staff_id: null,
    assigned_staff_name: null,
    resolution_note: '',
    created_at: `${today}T09:00:00Z`,
    updated_at: `${today}T09:00:00Z`,
    history: [
      {
        status: 'OPEN',
        note: 'Issue reported by Dr. Priya Nair.',
        actor: 'Dr. Priya Nair',
        timestamp: `${today}T09:00:00Z`,
      },
    ],
  },
  {
    id: 'TKT-405',
    room_id: 'rm-104',
    room_code: 'A-104',
    building: 'Academic Block A',
    floor: 1,
    category: 'Furniture',
    priority: 'LOW',
    status: 'RESOLVED',
    description: 'Two writing-arm chairs in row 3 had loose bolts.',
    photo_url: null,
    reporter_id: 'usr-1',
    reporter_name: 'Aarav Sharma',
    reporter_email: 'student@campus.edu',
    assigned_staff_id: 'usr-5',
    assigned_staff_name: 'Sanjay Verma',
    resolution_note: 'Tightened hardware and replaced missing washers on chairs #11 and #12.',
    created_at: `${twoDaysAgo}T11:00:00Z`,
    updated_at: `${yesterday}T10:40:00Z`,
    history: [
      {
        status: 'OPEN',
        note: 'Ticket reported.',
        actor: 'Aarav Sharma',
        timestamp: `${twoDaysAgo}T11:00:00Z`,
      },
      {
        status: 'ASSIGNED',
        note: 'Assigned to Sanjay Verma.',
        actor: 'Meera Deshmukh',
        timestamp: `${twoDaysAgo}T12:15:00Z`,
      },
      {
        status: 'IN_PROGRESS',
        note: 'Inspecting row 3 seating.',
        actor: 'Sanjay Verma',
        timestamp: `${yesterday}T09:30:00Z`,
      },
      {
        status: 'RESOLVED',
        note: 'Tightened hardware and replaced missing washers on chairs #11 and #12.',
        actor: 'Sanjay Verma',
        timestamp: `${yesterday}T10:40:00Z`,
      },
    ],
  },
  {
    id: 'TKT-406',
    room_id: 'rm-204',
    room_code: 'A-204',
    building: 'Academic Block A',
    floor: 2,
    category: 'Other',
    priority: 'LOW',
    status: 'ASSIGNED',
    description: 'Whiteboard marker tray detached from wall bracket.',
    photo_url: null,
    reporter_id: 'usr-2',
    reporter_name: 'Dr. Priya Nair',
    reporter_email: 'faculty@campus.edu',
    assigned_staff_id: 'usr-5',
    assigned_staff_name: 'Sanjay Verma',
    resolution_note: '',
    created_at: `${yesterday}T13:10:00Z`,
    updated_at: `${yesterday}T14:25:00Z`,
    history: [
      {
        status: 'OPEN',
        note: 'Ticket reported.',
        actor: 'Dr. Priya Nair',
        timestamp: `${yesterday}T13:10:00Z`,
      },
      {
        status: 'ASSIGNED',
        note: 'Assigned to Sanjay Verma.',
        actor: 'Meera Deshmukh',
        timestamp: `${yesterday}T14:25:00Z`,
      },
    ],
  },
];

function overlaps(startA, endA, startB, endB) {
  const a1 = timeToMinutes(startA);
  const a2 = timeToMinutes(endA);
  const b1 = timeToMinutes(startB);
  const b2 = timeToMinutes(endB);
  return a1 < b2 && b1 < a2;
}

function getBlockingTicketForRoom(roomId) {
  return (
    ticketsStore.find(
      (t) => t.room_id === roomId && t.priority === 'CRITICAL' && t.status !== 'RESOLVED'
    ) || null
  );
}

function enrichRoomForSlot(room, { date = today, start_time = '10:00', end_time = '11:00' } = {}) {
  const blocking = getBlockingTicketForRoom(room.id);
  const isMaintenance = room.status === 'MAINTENANCE' || Boolean(blocking);
  const clashingBooking = bookingsStore.find(
    (b) =>
      b.room_id === room.id &&
      b.date === date &&
      b.status !== 'CANCELLED' &&
      overlaps(start_time, end_time, b.start_time, b.end_time)
  );

  let slotStatus = 'AVAILABLE';
  if (isMaintenance) {
    slotStatus = 'MAINTENANCE';
  } else if (clashingBooking) {
    slotStatus = 'BOOKED';
  }

  return {
    ...room,
    status: isMaintenance ? 'MAINTENANCE' : room.status,
    slot_status: slotStatus,
    blocking_ticket: blocking
      ? {
          id: blocking.id,
          priority: blocking.priority,
          category: blocking.category,
          description: blocking.description,
          status: blocking.status,
        }
      : null,
    active_booking: clashingBooking || null,
  };
}

function makeHttpError(status, data) {
  const err = new Error(data.message || `Request failed with status ${status}`);
  err.response = { status, data };
  return err;
}

export const mockHandlers = {
  login({ email, password }) {
    const found = mockUsers.find(
      (u) => u.email.toLowerCase() === String(email).toLowerCase() && u.password === password
    );
    if (!found) {
      throw makeHttpError(401, { message: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' });
    }
    const { password: _, ...safeUser } = found;
    return {
      token: `mock-jwt-${safeUser.role.toLowerCase()}-${Date.now()}`,
      user: safeUser,
    };
  },

  register({ name, email, password, role = 'STUDENT', department }) {
    const exists = mockUsers.some((u) => u.email.toLowerCase() === String(email).toLowerCase());
    if (exists) {
      throw makeHttpError(409, { message: 'An account with this email already exists.', code: 'EMAIL_EXISTS' });
    }
    const safeRole = role === 'FACULTY' ? 'FACULTY' : 'STUDENT';
    const newUser = {
      id: `usr-${mockUsers.length + 1}`,
      name,
      email,
      password,
      role: safeRole,
      department: department || 'General Studies',
    };
    mockUsers.push(newUser);
    const { password: _, ...safeUser } = newUser;
    return {
      token: `mock-jwt-${safeRole.toLowerCase()}-${Date.now()}`,
      user: safeUser,
    };
  },

  me(currentUser) {
    return currentUser || null;
  },

  getRooms(params = {}) {
    const {
      date = today,
      start_time = '10:00',
      end_time = '11:00',
      floor,
      min_capacity,
      facilities,
      building,
    } = params;

    let result = roomsStore.map((room) => enrichRoomForSlot(room, { date, start_time, end_time }));

    if (building) {
      result = result.filter((r) => r.building === building);
    }
    if (floor && floor !== 'ALL') {
      result = result.filter((r) => String(r.floor) === String(floor));
    }
    if (min_capacity) {
      result = result.filter((r) => r.capacity >= Number(min_capacity));
    }
    if (facilities) {
      const reqList = Array.isArray(facilities)
        ? facilities
        : String(facilities)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
      if (reqList.length > 0) {
        result = result.filter((r) => reqList.every((f) => r.facilities.includes(f)));
      }
    }
    return result;
  },

  createRoom(payload) {
    const codeExists = roomsStore.some(
      (r) => r.room_code.toLowerCase() === String(payload.room_code).toLowerCase()
    );
    if (codeExists) {
      throw makeHttpError(409, { message: `Room ${payload.room_code} already exists.`, code: 'ROOM_EXISTS' });
    }
    const created = {
      id: `rm-${Date.now().toString().slice(-4)}`,
      building: payload.building || 'Academic Block A',
      floor: Number(payload.floor) || 1,
      room_code: String(payload.room_code).toUpperCase(),
      capacity: Number(payload.capacity) || 30,
      facilities: payload.facilities || [],
      status: payload.status || 'AVAILABLE',
    };
    roomsStore = [created, ...roomsStore];
    return enrichRoomForSlot(created);
  },

  updateRoom(id, payload) {
    const idx = roomsStore.findIndex((r) => r.id === id);
    if (idx === -1) {
      throw makeHttpError(404, { message: 'Room not found.', code: 'NOT_FOUND' });
    }
    const updated = {
      ...roomsStore[idx],
      ...payload,
      floor: payload.floor !== undefined ? Number(payload.floor) : roomsStore[idx].floor,
      capacity: payload.capacity !== undefined ? Number(payload.capacity) : roomsStore[idx].capacity,
    };
    roomsStore[idx] = updated;
    return enrichRoomForSlot(updated);
  },

  deleteRoom(id) {
    const hasFutureBookings = bookingsStore.some(
      (b) => b.room_id === id && b.status === 'CONFIRMED' && b.date >= today
    );
    if (hasFutureBookings) {
      throw makeHttpError(409, {
        message: 'Cannot delete room while upcoming confirmed bookings exist. Cancel them first.',
        code: 'ROOM_HAS_BOOKINGS',
      });
    }
    roomsStore = roomsStore.filter((r) => r.id !== id);
    return { deleted: true, id };
  },

  getBookings(params = {}, currentUser) {
    let list = [...bookingsStore];
    if (params.mine && currentUser) {
      list = list.filter((b) => b.user_id === currentUser.id || b.user_name === currentUser.name);
    }
    if (params.room_id) {
      list = list.filter((b) => b.room_id === params.room_id);
    }
    if (params.date) {
      list = list.filter((b) => b.date === params.date);
    }
    return list.sort((a, b) => (a.date + a.start_time < b.date + b.start_time ? 1 : -1));
  },

  createBooking(payload, currentUser) {
    const room = roomsStore.find((r) => r.id === payload.room_id);
    if (!room) {
      throw makeHttpError(404, { message: 'Selected room does not exist.', code: 'ROOM_NOT_FOUND' });
    }

    const blocking = getBlockingTicketForRoom(room.id);
    if (room.status === 'MAINTENANCE' || blocking) {
      throw makeHttpError(409, {
        message: `${room.room_code} is locked for maintenance${blocking ? ` (${blocking.id}: ${blocking.priority})` : ''}.`,
        code: 'ROOM_MAINTENANCE_LOCKED',
        conflict: {
          booking: {
            room_code: room.room_code,
            date: payload.date,
            start_time: payload.start_time,
            end_time: payload.end_time,
            user_name: 'Campus Maintenance Lock',
            purpose: blocking ? blocking.description : 'Scheduled facility maintenance',
          },
        },
        suggestions: roomsStore
          .filter((r) => r.id !== room.id && r.status === 'AVAILABLE' && !getBlockingTicketForRoom(r.id))
          .slice(0, 3)
          .map((alt) => ({
            room: enrichRoomForSlot(alt),
            start_time: payload.start_time,
            end_time: payload.end_time,
          })),
      });
    }

    const clashing = bookingsStore.find(
      (b) =>
        b.room_id === payload.room_id &&
        b.date === payload.date &&
        b.status !== 'CANCELLED' &&
        overlaps(payload.start_time, payload.end_time, b.start_time, b.end_time)
    );

    if (clashing) {
      const alternatives = roomsStore
        .filter((r) => {
          if (r.id === room.id || r.status === 'MAINTENANCE' || getBlockingTicketForRoom(r.id)) return false;
          const busy = bookingsStore.some(
            (b) =>
              b.room_id === r.id &&
              b.date === payload.date &&
              b.status !== 'CANCELLED' &&
              overlaps(payload.start_time, payload.end_time, b.start_time, b.end_time)
          );
          return !busy;
        })
        .sort((a, b) => Math.abs(a.capacity - room.capacity) - Math.abs(b.capacity - room.capacity))
        .slice(0, 3)
        .map((alt) => ({
          room: enrichRoomForSlot(alt),
          start_time: payload.start_time,
          end_time: payload.end_time,
        }));

      throw makeHttpError(409, {
        message: `Time slot conflict in ${room.room_code}. Another reservation overlaps ${payload.start_time}–${payload.end_time}.`,
        code: 'BOOKING_CONFLICT',
        conflict: { booking: clashing },
        suggestions: alternatives,
      });
    }

    const created = {
      id: `bk-${Date.now().toString().slice(-4)}`,
      room_id: room.id,
      room_code: room.room_code,
      building: room.building,
      floor: room.floor,
      capacity: room.capacity,
      facilities: room.facilities,
      user_id: currentUser?.id || 'usr-1',
      user_name: currentUser?.name || 'Campus User',
      user_role: currentUser?.role || 'STUDENT',
      date: payload.date,
      start_time: payload.start_time,
      end_time: payload.end_time,
      purpose: payload.purpose,
      status: 'CONFIRMED',
      created_at: new Date().toISOString(),
    };
    bookingsStore = [created, ...bookingsStore];
    return created;
  },

  cancelBooking(id) {
    const idx = bookingsStore.findIndex((b) => b.id === id);
    if (idx === -1) {
      throw makeHttpError(404, { message: 'Booking not found.', code: 'NOT_FOUND' });
    }
    bookingsStore[idx] = { ...bookingsStore[idx], status: 'CANCELLED' };
    return bookingsStore[idx];
  },

  getTickets(params = {}) {
    let list = [...ticketsStore];
    if (params.status) list = list.filter((t) => t.status === params.status);
    if (params.priority) list = list.filter((t) => t.priority === params.priority);
    if (params.category) list = list.filter((t) => t.category === params.category);
    if (params.room_id) list = list.filter((t) => t.room_id === params.room_id);
    if (params.assigned_staff_id) {
      list = list.filter((t) => t.assigned_staff_id === params.assigned_staff_id);
    }
    return list.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  },

  createTicket(formData, currentUser) {
    const getField = (k) => (formData instanceof FormData ? formData.get(k) : formData[k]);
    const roomId = getField('room_id');
    const category = getField('category') || 'Other';
    const priority = getField('priority') || 'MEDIUM';
    const description = getField('description') || '';
    const photo = getField('photo');

    const room = roomsStore.find((r) => r.id === roomId);
    if (!room) {
      throw makeHttpError(400, { message: 'Please choose a valid classroom.', code: 'INVALID_ROOM' });
    }

    let photoUrl = null;
    if (photo && typeof File !== 'undefined' && photo instanceof File) {
      photoUrl = URL.createObjectURL(photo);
    }

    const nowIso = new Date().toISOString();
    const created = {
      id: `TKT-${Math.floor(407 + Math.random() * 500)}`,
      room_id: room.id,
      room_code: room.room_code,
      building: room.building,
      floor: room.floor,
      category,
      priority,
      status: 'OPEN',
      description,
      photo_url: photoUrl,
      reporter_id: currentUser?.id || 'usr-1',
      reporter_name: currentUser?.name || 'Campus User',
      reporter_email: currentUser?.email || 'user@campus.edu',
      assigned_staff_id: null,
      assigned_staff_name: null,
      resolution_note: '',
      created_at: nowIso,
      updated_at: nowIso,
      history: [
        {
          status: 'OPEN',
          note:
            priority === 'CRITICAL'
              ? 'Reported with CRITICAL priority — room automatically locked from bookings.'
              : 'Issue submitted via CampusFlow portal.',
          actor: currentUser?.name || 'Campus User',
          timestamp: nowIso,
        },
      ],
    };

    ticketsStore = [created, ...ticketsStore];

    if (priority === 'CRITICAL') {
      roomsStore = roomsStore.map((r) => (r.id === room.id ? { ...r, status: 'MAINTENANCE' } : r));
    }

    return created;
  },

  updateTicket(id, payload, currentUser) {
    const idx = ticketsStore.findIndex((t) => t.id === id);
    if (idx === -1) {
      throw makeHttpError(404, { message: 'Ticket not found.', code: 'NOT_FOUND' });
    }
    const prev = ticketsStore[idx];
    const nowIso = new Date().toISOString();

    let nextStaffName = prev.assigned_staff_name;
    let nextStaffId = prev.assigned_staff_id;
    let nextStatus = payload.status || prev.status;

    if (payload.assigned_staff_id !== undefined) {
      nextStaffId = payload.assigned_staff_id || null;
      const staff = mockUsers.find((u) => u.id === nextStaffId);
      nextStaffName = staff ? staff.name : null;
      if (nextStaffId && prev.status === 'OPEN' && !payload.status) {
        nextStatus = 'ASSIGNED';
      }
    }

    const noteParts = [];
    if (payload.assigned_staff_id && payload.assigned_staff_id !== prev.assigned_staff_id) {
      noteParts.push(`Assigned to ${nextStaffName || 'staff'}`);
    }
    if (payload.priority && payload.priority !== prev.priority) {
      noteParts.push(`Priority changed ${prev.priority} → ${payload.priority}`);
    }
    if (payload.resolution_note && payload.resolution_note !== prev.resolution_note) {
      noteParts.push(payload.resolution_note);
    }
    if (noteParts.length === 0 && nextStatus !== prev.status) {
      noteParts.push(`Status updated to ${nextStatus}`);
    }

    const updated = {
      ...prev,
      status: nextStatus,
      priority: payload.priority || prev.priority,
      assigned_staff_id: nextStaffId,
      assigned_staff_name: nextStaffName,
      resolution_note:
        payload.resolution_note !== undefined ? payload.resolution_note : prev.resolution_note,
      updated_at: nowIso,
      history:
        noteParts.length > 0
          ? [
              ...prev.history,
              {
                status: nextStatus,
                note: noteParts.join(' · '),
                actor: currentUser?.name || 'System',
                timestamp: nowIso,
              },
            ]
          : prev.history,
    };

    ticketsStore[idx] = updated;

    if (updated.priority === 'CRITICAL' && updated.status !== 'RESOLVED') {
      roomsStore = roomsStore.map((r) =>
        r.id === updated.room_id ? { ...r, status: 'MAINTENANCE' } : r
      );
    } else if (updated.status === 'RESOLVED') {
      const stillBlocked = getBlockingTicketForRoom(updated.room_id);
      if (!stillBlocked) {
        roomsStore = roomsStore.map((r) =>
          r.id === updated.room_id && r.room_code !== 'A-105' ? { ...r, status: 'AVAILABLE' } : r
        );
      }
    }

    return updated;
  },

  getUsers(params = {}) {
    let list = mockUsers.map(({ password: _, ...rest }) => rest);
    if (params.role) {
      list = list.filter((u) => u.role === params.role);
    }
    return list;
  },

  getDashboardSummary() {
    const enrichedRooms = roomsStore.map((r) => enrichRoomForSlot(r));
    const availableNow = enrichedRooms.filter((r) => r.slot_status === 'AVAILABLE').length;
    const blockedRooms = enrichedRooms.filter((r) => r.slot_status === 'MAINTENANCE').length;
    const activeBookingsToday = bookingsStore.filter(
      (b) => b.date === today && b.status === 'CONFIRMED'
    ).length;
    const openTickets = ticketsStore.filter((t) => t.status !== 'RESOLVED').length;

    const floorHealth = [1, 2, 3].map((fl) => {
      const floorRooms = enrichedRooms.filter((r) => r.floor === fl);
      return {
        floor: fl,
        total: floorRooms.length,
        available: floorRooms.filter((r) => r.slot_status === 'AVAILABLE').length,
        booked: floorRooms.filter((r) => r.slot_status === 'BOOKED').length,
        maintenance: floorRooms.filter((r) => r.slot_status === 'MAINTENANCE').length,
      };
    });

    return {
      kpis: {
        totalRooms: enrichedRooms.length,
        availableNow,
        activeBookingsToday,
        openTickets,
        criticalBlockedRooms: blockedRooms,
      },
      floorHealth,
      recentBookings: bookingsStore.slice(0, 5),
      openTicketsPreview: ticketsStore.filter((t) => t.status !== 'RESOLVED').slice(0, 5),
    };
  },

  getAnalytics() {
    const enrichedRooms = roomsStore.map((r) => enrichRoomForSlot(r));
    const utilizationByFloor = [1, 2, 3].map((fl) => {
      const floorRooms = enrichedRooms.filter((r) => r.floor === fl);
      const floorBookings = bookingsStore.filter(
        (b) => b.floor === fl && b.status !== 'CANCELLED'
      ).length;
      const pct = Math.min(96, Math.round(((floorBookings * 14) / Math.max(1, floorRooms.length)) * 4 + 28));
      return {
        label: `Floor ${fl}`,
        floor: fl,
        rooms: floorRooms.length,
        bookings: floorBookings,
        utilizationPct: pct,
      };
    });

    const categoryMap = {};
    ticketsStore.forEach((t) => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + 1;
    });
    const ticketsByCategory = Object.entries(categoryMap).map(([category, count]) => ({
      category,
      count,
    }));

    const priorityCounts = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => ({
      priority: p,
      count: ticketsStore.filter((t) => t.priority === p).length,
    }));

    const staffMembers = mockUsers.filter((u) => u.role === 'STAFF');
    const staffWorkload = staffMembers.map((staff) => {
      const assigned = ticketsStore.filter((t) => t.assigned_staff_id === staff.id);
      return {
        id: staff.id,
        name: staff.name,
        department: staff.department,
        open: assigned.filter((t) => t.status !== 'RESOLVED').length,
        resolved: assigned.filter((t) => t.status === 'RESOLVED').length,
      };
    });

    return {
      kpis: {
        avgUtilizationPct: Math.round(
          utilizationByFloor.reduce((acc, item) => acc + item.utilizationPct, 0) /
            utilizationByFloor.length
        ),
        avgResolutionHours: 4.2,
        totalBookings: bookingsStore.filter((b) => b.status !== 'CANCELLED').length,
        unassignedTickets: ticketsStore.filter((t) => !t.assigned_staff_id && t.status !== 'RESOLVED').length,
      },
      utilizationByFloor,
      ticketsByCategory,
      priorityCounts,
      staffWorkload,
      unassignedQueue: ticketsStore.filter((t) => !t.assigned_staff_id && t.status !== 'RESOLVED'),
      staffList: staffMembers.map(({ password: _, ...rest }) => rest),
      rawBookings: bookingsStore,
      rawTickets: ticketsStore,
    };
  },
};
