import bcrypt from 'bcryptjs';
import { getDb } from '../src/db/database.js';
import { addDaysLocal, getTodayLocalDate } from '../src/utils/time.js';

export function seedDatabase() {
  const db = getDb();
  const now = new Date().toISOString();
  const today = getTodayLocalDate();
  const tomorrow = addDaysLocal(1);
  const nextWeek = addDaysLocal(4);
  const yesterday = addDaysLocal(-1);
  const twoDaysAgo = addDaysLocal(-2);

  const passwordHash = bcrypt.hashSync('demo123', 10);

  const runSeed = db.transaction(() => {
    db.exec(`
      DELETE FROM notifications;
      DELETE FROM ticket_history;
      DELETE FROM tickets;
      DELETE FROM bookings;
      DELETE FROM rooms;
      DELETE FROM users;
    `);

    const insertUser = db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, department, register_number, year, semester, employee_id, created_at)
      VALUES (@id, @name, @email, @password_hash, @role, @department, @register_number, @year, @semester, @employee_id, @created_at)
    `);

    const users = [
      {
        id: 'usr-admin',
        name: 'Meera Deshmukh',
        email: 'admin@campus.edu',
        password_hash: passwordHash,
        role: 'ADMIN',
        department: 'Campus Operations',
        register_number: null,
        year: null,
        semester: null,
        employee_id: 'EMP-ADM-01',
        created_at: now,
      },
      {
        id: 'usr-staff-1',
        name: 'Rohan Kulkarni',
        email: 'staff@campus.edu',
        password_hash: passwordHash,
        role: 'STAFF',
        department: 'Campus Facilities & Ops',
        register_number: null,
        year: null,
        semester: null,
        employee_id: 'EMP-STF-01',
        created_at: now,
      },
      {
        id: 'usr-staff-2',
        name: 'Sanjay Verma',
        email: 'staff2@campus.edu',
        password_hash: passwordHash,
        role: 'STAFF',
        department: 'Electrical & HVAC Ops',
        register_number: null,
        year: null,
        semester: null,
        employee_id: 'EMP-STF-02',
        created_at: now,
      },
      {
        id: 'usr-faculty',
        name: 'Dr. Priya Nair',
        email: 'faculty@campus.edu',
        password_hash: passwordHash,
        role: 'FACULTY',
        department: 'Electrical Engineering',
        register_number: null,
        year: null,
        semester: null,
        employee_id: 'EMP-FAC-14',
        created_at: now,
      },
      {
        id: 'usr-student',
        name: 'Aarav Sharma',
        email: 'student@campus.edu',
        password_hash: passwordHash,
        role: 'STUDENT',
        department: 'Computer Science',
        register_number: '23CS1042',
        year: 3,
        semester: 6,
        employee_id: null,
        created_at: now,
      },
    ];

    users.forEach((u) => insertUser.run(u));

    const insertRoom = db.prepare(`
      INSERT INTO rooms (id, building, floor, room_code, capacity, facilities, status, created_at)
      VALUES (@id, @building, @floor, @room_code, @capacity, @facilities, @status, @created_at)
    `);

    const rooms = [
      { id: 'rm-101', building: 'Main Block', floor: 1, room_code: 'A-101', capacity: 60, facilities: ['Projector', 'AC', 'Mic/Audio'], status: 'AVAILABLE' },
      { id: 'rm-102', building: 'Main Block', floor: 1, room_code: 'A-102', capacity: 40, facilities: ['Projector', 'AC'], status: 'AVAILABLE' },
      { id: 'rm-103', building: 'Main Block', floor: 1, room_code: 'A-103', capacity: 120, facilities: ['Projector', 'AC', 'Smartboard', 'Mic/Audio'], status: 'AVAILABLE' },
      { id: 'rm-104', building: 'Main Block', floor: 1, room_code: 'A-104', capacity: 30, facilities: ['Smartboard', 'AC'], status: 'AVAILABLE' },
      { id: 'rm-105', building: 'Main Block', floor: 1, room_code: 'A-105', capacity: 35, facilities: ['AC'], status: 'MAINTENANCE' },
      { id: 'rm-201', building: 'Main Block', floor: 2, room_code: 'A-201', capacity: 45, facilities: ['Projector', 'AC', 'Smartboard'], status: 'AVAILABLE' },
      { id: 'rm-202', building: 'Main Block', floor: 2, room_code: 'A-202', capacity: 60, facilities: ['Lab PCs', 'Projector', 'AC'], status: 'AVAILABLE' },
      { id: 'rm-203', building: 'Main Block', floor: 2, room_code: 'A-203', capacity: 60, facilities: ['Projector', 'AC', 'Mic/Audio'], status: 'MAINTENANCE' },
      { id: 'rm-204', building: 'Main Block', floor: 2, room_code: 'A-204', capacity: 36, facilities: ['Lab PCs', 'AC'], status: 'AVAILABLE' },
      { id: 'rm-205', building: 'Main Block', floor: 2, room_code: 'A-205', capacity: 80, facilities: ['Projector', 'AC', 'Smartboard', 'Mic/Audio'], status: 'AVAILABLE' },
      { id: 'rm-301', building: 'Main Block', floor: 3, room_code: 'A-301', capacity: 30, facilities: ['Smartboard', 'AC'], status: 'AVAILABLE' },
      { id: 'rm-302', building: 'Main Block', floor: 3, room_code: 'A-302', capacity: 50, facilities: ['Projector', 'Lab PCs', 'AC'], status: 'AVAILABLE' },
      { id: 'rm-303', building: 'Main Block', floor: 3, room_code: 'A-303', capacity: 90, facilities: ['Projector', 'AC', 'Smartboard', 'Mic/Audio'], status: 'AVAILABLE' },
      { id: 'rm-304', building: 'Main Block', floor: 3, room_code: 'A-304', capacity: 30, facilities: ['Projector'], status: 'AVAILABLE' },
    ];

    rooms.forEach((r) =>
      insertRoom.run({
        ...r,
        facilities: JSON.stringify(r.facilities),
        created_at: now,
      })
    );

    const insertBooking = db.prepare(`
      INSERT INTO bookings (id, room_id, user_id, date, start_time, end_time, purpose, status, created_at, cancelled_at)
      VALUES (@id, @room_id, @user_id, @date, @start_time, @end_time, @purpose, @status, @created_at, @cancelled_at)
    `);

    const bookings = [
      {
        id: 'bk-1001',
        room_id: 'rm-101',
        user_id: 'usr-faculty',
        date: today,
        start_time: '10:00',
        end_time: '12:00',
        purpose: 'CS301 Algorithms Mid-Term Review',
        status: 'CONFIRMED',
        created_at: `${yesterday}T09:15:00.000Z`,
        cancelled_at: null,
      },
      {
        id: 'bk-1002',
        room_id: 'rm-103',
        user_id: 'usr-faculty',
        date: today,
        start_time: '14:00',
        end_time: '16:00',
        purpose: 'Embedded Systems Guest Lecture',
        status: 'CONFIRMED',
        created_at: `${yesterday}T11:30:00.000Z`,
        cancelled_at: null,
      },
      {
        id: 'bk-1003',
        room_id: 'rm-201',
        user_id: 'usr-student',
        date: today,
        start_time: '15:00',
        end_time: '17:00',
        purpose: 'Robotics Club Design Sprint',
        status: 'CONFIRMED',
        created_at: `${yesterday}T16:40:00.000Z`,
        cancelled_at: null,
      },
      {
        id: 'bk-1004',
        room_id: 'rm-202',
        user_id: 'usr-student',
        date: tomorrow,
        start_time: '09:00',
        end_time: '11:00',
        purpose: 'Hackathon Team Dry Run',
        status: 'CONFIRMED',
        created_at: now,
        cancelled_at: null,
      },
      {
        id: 'bk-1005',
        room_id: 'rm-303',
        user_id: 'usr-admin',
        date: nextWeek,
        start_time: '11:00',
        end_time: '13:00',
        purpose: 'Department Accreditation Briefing',
        status: 'CONFIRMED',
        created_at: `${yesterday}T14:00:00.000Z`,
        cancelled_at: null,
      },
      {
        id: 'bk-1006',
        room_id: 'rm-104',
        user_id: 'usr-student',
        date: yesterday,
        start_time: '13:00',
        end_time: '15:00',
        purpose: 'Database Study Group',
        status: 'CONFIRMED',
        created_at: `${twoDaysAgo}T10:15:00.000Z`,
        cancelled_at: null,
      },
      {
        id: 'bk-1007',
        room_id: 'rm-301',
        user_id: 'usr-faculty',
        date: twoDaysAgo,
        start_time: '10:00',
        end_time: '12:00',
        purpose: 'Signals & Systems Tutorial',
        status: 'CONFIRMED',
        created_at: `${twoDaysAgo}T07:20:00.000Z`,
        cancelled_at: null,
      },
      {
        id: 'bk-1008',
        room_id: 'rm-204',
        user_id: 'usr-student',
        date: tomorrow,
        start_time: '14:00',
        end_time: '15:00',
        purpose: 'Compiler Lab Practice',
        status: 'CANCELLED',
        created_at: `${yesterday}T18:05:00.000Z`,
        cancelled_at: now,
      },
    ];

    bookings.forEach((b) => insertBooking.run(b));

    const insertTicket = db.prepare(`
      INSERT INTO tickets (id, room_id, reporter_id, category, priority, status, description, photo_path, assigned_staff_id, resolution_note, created_at, updated_at)
      VALUES (@id, @room_id, @reporter_id, @category, @priority, @status, @description, @photo_path, @assigned_staff_id, @resolution_note, @created_at, @updated_at)
    `);

    const tickets = [
      {
        id: 'TKT-401',
        room_id: 'rm-203',
        reporter_id: 'usr-faculty',
        category: 'Electrical',
        priority: 'CRITICAL',
        status: 'IN_PROGRESS',
        description:
          'Main HVAC distribution breaker tripped twice with visible sparking near ceiling conduit. Room must remain locked.',
        photo_path: null,
        assigned_staff_id: 'usr-staff-1',
        resolution_note: 'Isolated branch circuit; awaiting replacement relay module.',
        created_at: `${today}T07:45:00.000Z`,
        updated_at: `${today}T09:10:00.000Z`,
      },
      {
        id: 'TKT-402',
        room_id: 'rm-105',
        reporter_id: 'usr-student',
        category: 'AC/HVAC',
        priority: 'HIGH',
        status: 'ASSIGNED',
        description:
          'Split AC unit leaking condensate onto front bench row and thermostat panel unresponsive.',
        photo_path: null,
        assigned_staff_id: 'usr-staff-1',
        resolution_note: '',
        created_at: `${yesterday}T15:20:00.000Z`,
        updated_at: `${yesterday}T16:00:00.000Z`,
      },
      {
        id: 'TKT-403',
        room_id: 'rm-102',
        reporter_id: 'usr-student',
        category: 'Projector/AV',
        priority: 'MEDIUM',
        status: 'OPEN',
        description:
          'Ceiling projector lamp shows dim-bulb warning and HDMI port on podium loses signal intermittently.',
        photo_path: null,
        assigned_staff_id: null,
        resolution_note: '',
        created_at: `${today}T08:30:00.000Z`,
        updated_at: `${today}T08:30:00.000Z`,
      },
      {
        id: 'TKT-404',
        room_id: 'rm-302',
        reporter_id: 'usr-faculty',
        category: 'Plumbing',
        priority: 'HIGH',
        status: 'OPEN',
        description:
          'Water seepage noticed near lab rear sink drain line; floor mat damp near server rack.',
        photo_path: null,
        assigned_staff_id: null,
        resolution_note: '',
        created_at: `${today}T09:00:00.000Z`,
        updated_at: `${today}T09:00:00.000Z`,
      },
      {
        id: 'TKT-405',
        room_id: 'rm-104',
        reporter_id: 'usr-student',
        category: 'Furniture',
        priority: 'LOW',
        status: 'RESOLVED',
        description: 'Two writing-arm chairs in row 3 had loose bolts.',
        photo_path: null,
        assigned_staff_id: 'usr-staff-2',
        resolution_note: 'Tightened hardware and replaced missing washers on chairs #11 and #12.',
        created_at: `${twoDaysAgo}T11:00:00.000Z`,
        updated_at: `${yesterday}T10:40:00.000Z`,
      },
      {
        id: 'TKT-406',
        room_id: 'rm-204',
        reporter_id: 'usr-faculty',
        category: 'Other',
        priority: 'LOW',
        status: 'ASSIGNED',
        description: 'Whiteboard marker tray detached from wall bracket.',
        photo_path: null,
        assigned_staff_id: 'usr-staff-2',
        resolution_note: '',
        created_at: `${yesterday}T13:10:00.000Z`,
        updated_at: `${yesterday}T14:25:00.000Z`,
      },
    ];

    tickets.forEach((t) => insertTicket.run(t));

    const insertHistory = db.prepare(`
      INSERT INTO ticket_history (id, ticket_id, status, priority, note, changed_by, changed_at)
      VALUES (@id, @ticket_id, @status, @priority, @note, @changed_by, @changed_at)
    `);

    const histories = [
      { id: 'th-1', ticket_id: 'TKT-401', status: 'OPEN', priority: 'CRITICAL', note: 'Ticket reported with CRITICAL severity — room locked automatically.', changed_by: 'usr-faculty', changed_at: `${today}T07:45:00.000Z` },
      { id: 'th-2', ticket_id: 'TKT-401', status: 'ASSIGNED', priority: 'CRITICAL', note: 'Assigned to Rohan Kulkarni by Campus Operations.', changed_by: 'usr-admin', changed_at: `${today}T08:05:00.000Z` },
      { id: 'th-3', ticket_id: 'TKT-401', status: 'IN_PROGRESS', priority: 'CRITICAL', note: 'Isolated branch circuit; awaiting replacement relay module.', changed_by: 'usr-staff-1', changed_at: `${today}T09:10:00.000Z` },
      { id: 'th-4', ticket_id: 'TKT-402', status: 'OPEN', priority: 'HIGH', note: 'Ticket submitted by Aarav Sharma.', changed_by: 'usr-student', changed_at: `${yesterday}T15:20:00.000Z` },
      { id: 'th-5', ticket_id: 'TKT-402', status: 'ASSIGNED', priority: 'HIGH', note: 'Assigned to Rohan Kulkarni.', changed_by: 'usr-admin', changed_at: `${yesterday}T16:00:00.000Z` },
      { id: 'th-6', ticket_id: 'TKT-403', status: 'OPEN', priority: 'MEDIUM', note: 'Projector warning reported.', changed_by: 'usr-student', changed_at: `${today}T08:30:00.000Z` },
      { id: 'th-7', ticket_id: 'TKT-404', status: 'OPEN', priority: 'HIGH', note: 'Plumbing seepage logged.', changed_by: 'usr-faculty', changed_at: `${today}T09:00:00.000Z` },
      { id: 'th-8', ticket_id: 'TKT-405', status: 'OPEN', priority: 'LOW', note: 'Chair repair reported.', changed_by: 'usr-student', changed_at: `${twoDaysAgo}T11:00:00.000Z` },
      { id: 'th-9', ticket_id: 'TKT-405', status: 'ASSIGNED', priority: 'LOW', note: 'Assigned to Sanjay Verma.', changed_by: 'usr-admin', changed_at: `${twoDaysAgo}T12:15:00.000Z` },
      { id: 'th-10', ticket_id: 'TKT-405', status: 'IN_PROGRESS', priority: 'LOW', note: 'Inspecting row 3 seating.', changed_by: 'usr-staff-2', changed_at: `${yesterday}T09:30:00.000Z` },
      { id: 'th-11', ticket_id: 'TKT-405', status: 'RESOLVED', priority: 'LOW', note: 'Tightened hardware and replaced missing washers.', changed_by: 'usr-staff-2', changed_at: `${yesterday}T10:40:00.000Z` },
      { id: 'th-12', ticket_id: 'TKT-406', status: 'OPEN', priority: 'LOW', note: 'Marker tray detached.', changed_by: 'usr-faculty', changed_at: `${yesterday}T13:10:00.000Z` },
      { id: 'th-13', ticket_id: 'TKT-406', status: 'ASSIGNED', priority: 'LOW', note: 'Assigned to Sanjay Verma.', changed_by: 'usr-admin', changed_at: `${yesterday}T14:25:00.000Z` },
    ];

    histories.forEach((h) => insertHistory.run(h));

    const insertNotif = db.prepare(`
      INSERT INTO notifications (id, user_id, type, message, link, is_read, created_at)
      VALUES (@id, @user_id, @type, @message, @link, @is_read, @created_at)
    `);

    const notifications = [
      {
        id: 'ntf-1',
        user_id: 'usr-admin',
        type: 'CRITICAL_TICKET',
        message: 'Room A-203 auto-locked due to CRITICAL Electrical ticket TKT-401.',
        link: '/maintenance?ticket=TKT-401',
        is_read: 0,
        created_at: `${today}T07:45:00.000Z`,
      },
      {
        id: 'ntf-2',
        user_id: 'usr-staff-1',
        type: 'TICKET_ASSIGNED',
        message: 'You were assigned CRITICAL ticket TKT-401 in Room A-203.',
        link: '/maintenance?ticket=TKT-401',
        is_read: 0,
        created_at: `${today}T08:05:00.000Z`,
      },
      {
        id: 'ntf-3',
        user_id: 'usr-student',
        type: 'TICKET_RESOLVED',
        message: 'Your ticket TKT-405 in Room A-104 has been marked RESOLVED.',
        link: '/maintenance?ticket=TKT-405',
        is_read: 0,
        created_at: `${yesterday}T10:40:00.000Z`,
      },
    ];

    notifications.forEach((n) => insertNotif.run(n));
  });

  runSeed();
  console.log('CampusFlow SQLite database seeded successfully.');
}

const isMain = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isMain) {
  seedDatabase();
}
