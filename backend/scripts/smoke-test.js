import assert from 'assert';
import { createApp } from '../src/app.js';
import { seedDatabase } from './seed.js';
import { addDaysLocal } from '../src/utils/time.js';

async function run() {
  seedDatabase();
  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;
  const tomorrow = addDaysLocal(1);

  async function req(path, { method = 'GET', token, body, headers = {} } = {}) {
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
    const reqHeaders = { ...headers };
    if (token) reqHeaders.Authorization = `Bearer ${token}`;
    if (body && !isFormData) reqHeaders['Content-Type'] = 'application/json';

    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: reqHeaders,
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    });

    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : await res.text();
    return { status: res.status, headers: res.headers, data };
  }

  try {
    // 1. Health check
    const health = await req('/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.status, 'ok');
    console.log('✓ GET /health');

    // 2. Login all 4 roles
    const tokens = {};
    for (const [role, email] of [
      ['STUDENT', 'student@campus.edu'],
      ['FACULTY', 'faculty@campus.edu'],
      ['STAFF', 'staff@campus.edu'],
      ['ADMIN', 'admin@campus.edu'],
    ]) {
      const loginRes = await req('/auth/login', {
        method: 'POST',
        body: { email, password: 'demo123' },
      });
      assert.strictEqual(loginRes.status, 200, `Login failed for ${role}`);
      assert.ok(loginRes.data.token);
      assert.strictEqual(loginRes.data.user.role, role);
      tokens[role] = loginRes.data.token;

      const meRes = await req('/auth/me', { token: tokens[role] });
      assert.strictEqual(meRes.status, 200);
      assert.strictEqual(meRes.data.user.role, role);
    }
    console.log('✓ Login & /auth/me for all 4 roles');

    // Spoofed X-User-Role header ignored
    const spoofRes = await req('/users?role=STAFF', {
      token: tokens.STUDENT,
      headers: { 'X-User-Role': 'ADMIN' },
    });
    assert.strictEqual(spoofRes.status, 403);
    console.log('✓ X-User-Role header spoofing rejected (403)');

    const newStaff = await req('/users', {
      method: 'POST',
      token: tokens.ADMIN,
      body: {
        name: 'New Staff Member',
        email: 'new.staff@campus.edu',
        password: 'secure123',
        department: 'Campus Facilities',
        employee_id: 'EMP-TEST',
      },
    });
    assert.strictEqual(newStaff.status, 201);
    assert.strictEqual(newStaff.data.role, 'STAFF');
    assert.strictEqual(newStaff.data.employee_id, 'EMP-TEST');
    assert.strictEqual(Object.hasOwn(newStaff.data, 'password_hash'), false);

    const studentCreateStaff = await req('/users', {
      method: 'POST',
      token: tokens.STUDENT,
      body: {
        name: 'Unauthorized Staff',
        email: 'unauthorized.staff@campus.edu',
        password: 'secure123',
      },
    });
    assert.strictEqual(studentCreateStaff.status, 403);

    const duplicateStaff = await req('/users', {
      method: 'POST',
      token: tokens.ADMIN,
      body: {
        name: 'Duplicate Staff',
        email: 'NEW.STAFF@CAMPUS.EDU',
        password: 'secure123',
      },
    });
    assert.strictEqual(duplicateStaff.status, 409);

    const createdStaffLogin = await req('/auth/login', {
      method: 'POST',
      body: { email: 'new.staff@campus.edu', password: 'secure123' },
    });
    assert.strictEqual(createdStaffLogin.status, 200);
    assert.strictEqual(createdStaffLogin.data.user.role, 'STAFF');
    console.log('✓ Admin can create a staff account; unauthorized and duplicate requests rejected');

    // 3. Student booking > 2h rejected (400)
    const tooLong = await req('/bookings', {
      method: 'POST',
      token: tokens.STUDENT,
      body: {
        room_id: 'rm-101',
        date: tomorrow,
        start_time: '09:00',
        end_time: '12:00',
        purpose: 'Long study marathon',
      },
    });
    assert.strictEqual(tooLong.status, 400);
    assert.strictEqual(tooLong.data.code, 'VALIDATION_ERROR');
    console.log('✓ Student booking > 2h rejected (400)');

    const adminTooLong = await req('/bookings', {
      method: 'POST',
      token: tokens.ADMIN,
      body: {
        room_id: 'rm-101',
        date: tomorrow,
        start_time: '09:00',
        end_time: '18:00',
        purpose: 'Long admin reservation',
      },
    });
    assert.strictEqual(adminTooLong.status, 400);
    assert.strictEqual(adminTooLong.data.code, 'VALIDATION_ERROR');
    console.log('✓ Admin booking > 8h rejected (400)');

    // 4. Booking clash returns 409 with suggestions (rm-202 booked tomorrow 09:00-11:00)
    const clash = await req('/bookings', {
      method: 'POST',
      token: tokens.FACULTY,
      body: {
        room_id: 'rm-202',
        date: tomorrow,
        start_time: '09:30',
        end_time: '10:30',
        purpose: 'Overlapping lecture',
      },
    });
    assert.strictEqual(clash.status, 409);
    assert.strictEqual(clash.data.code, 'BOOKING_CONFLICT');
    assert.ok(clash.data.conflict?.booking);
    assert.ok(Array.isArray(clash.data.suggestions) && clash.data.suggestions.length > 0);
    console.log('✓ Booking clash returns 409 BOOKING_CONFLICT with suggestions');

    // 5. Booking a room with a critical ticket returns ROOM_BLOCKED
    const blocked = await req('/bookings', {
      method: 'POST',
      token: tokens.FACULTY,
      body: {
        room_id: 'rm-203',
        date: tomorrow,
        start_time: '10:00',
        end_time: '11:00',
        purpose: 'Blocked room check',
      },
    });
    assert.strictEqual(blocked.status, 409);
    assert.strictEqual(blocked.data.code, 'ROOM_BLOCKED');
    console.log('✓ Booking room with CRITICAL ticket returns 409 ROOM_BLOCKED');

    // 6. Critical ticket locks room and cancels overlapping future bookings
    const preBook = await req('/bookings', {
      method: 'POST',
      token: tokens.STUDENT,
      body: {
        room_id: 'rm-102',
        date: tomorrow,
        start_time: '12:00',
        end_time: '13:00',
        purpose: 'Book before critical outage',
      },
    });
    assert.strictEqual(preBook.status, 201);
    const bookedId = preBook.data.id;

    const critFd = new FormData();
    critFd.append('room_id', 'rm-102');
    critFd.append('category', 'Electrical');
    critFd.append('priority', 'CRITICAL');
    critFd.append('description', 'Smoke from main projector junction box');

    const critTicket = await req('/tickets', {
      method: 'POST',
      token: tokens.FACULTY,
      body: critFd,
    });
    assert.strictEqual(critTicket.status, 201);
    const critId = critTicket.data.id;

    const roomAfterCrit = await req('/rooms/rm-102', { token: tokens.ADMIN });
    assert.strictEqual(roomAfterCrit.data.status, 'MAINTENANCE');

    const studentBookings = await req('/bookings', { token: tokens.STUDENT });
    const cancelledBooking = studentBookings.data.find((b) => b.id === bookedId);
    assert.strictEqual(cancelledBooking.status, 'CANCELLED');

    const studentNotifs = await req('/notifications', { token: tokens.STUDENT });
    assert.ok(studentNotifs.data.notifications.some((n) => n.type === 'BOOKING_CANCELLED_MAINTENANCE'));
    console.log('✓ CRITICAL ticket locks room, cancels overlapping bookings, notifies affected user');

    // 7. Staff cannot update an unassigned ticket (403)
    const unassignedUpdate = await req('/tickets/TKT-403', {
      method: 'PATCH',
      token: tokens.STAFF,
      body: { status: 'IN_PROGRESS' },
    });
    assert.strictEqual(unassignedUpdate.status, 403);
    console.log('✓ Staff cannot update unassigned ticket (403)');

    // 8. Resolving the last critical ticket unlocks the room
    const assignRes = await req(`/tickets/${critId}`, {
      method: 'PATCH',
      token: tokens.ADMIN,
      body: { assigned_staff_id: 'usr-staff-1' },
    });
    assert.strictEqual(assignRes.status, 200);
    assert.strictEqual(assignRes.data.status, 'ASSIGNED');

    const inProgRes = await req(`/tickets/${critId}`, {
      method: 'PATCH',
      token: tokens.STAFF,
      body: { status: 'IN_PROGRESS' },
    });
    assert.strictEqual(inProgRes.status, 200);
    assert.strictEqual(inProgRes.data.status, 'IN_PROGRESS');

    const resolvedRes = await req(`/tickets/${critId}`, {
      method: 'PATCH',
      token: tokens.STAFF,
      body: { status: 'RESOLVED', resolution_note: 'Replaced junction relay and tested voltage.' },
    });
    assert.strictEqual(resolvedRes.status, 200);
    assert.strictEqual(resolvedRes.data.status, 'RESOLVED');

    const roomUnlocked = await req('/rooms/rm-102', { token: tokens.ADMIN });
    assert.strictEqual(roomUnlocked.data.status, 'AVAILABLE');
    console.log('✓ Resolving last critical ticket unlocks room back to AVAILABLE');

    // 9. Image upload accepts valid PNG and rejects invalid TXT
    const validImgFd = new FormData();
    validImgFd.append('room_id', 'rm-104');
    validImgFd.append('category', 'Furniture');
    validImgFd.append('description', 'Broken desk latch with valid PNG');
    validImgFd.append(
      'photo',
      new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], {
        type: 'image/png',
      }),
      'evidence.png'
    );
    const validUpload = await req('/tickets', {
      method: 'POST',
      token: tokens.STUDENT,
      body: validImgFd,
    });
    assert.strictEqual(validUpload.status, 201);
    assert.ok(validUpload.data.photo_url && validUpload.data.photo_url.includes('/uploads/'));

    const invalidImgFd = new FormData();
    invalidImgFd.append('room_id', 'rm-104');
    invalidImgFd.append('category', 'Furniture');
    invalidImgFd.append('description', 'Invalid text file upload');
    invalidImgFd.append('photo', new Blob(['hello'], { type: 'text/plain' }), 'notes.txt');
    const invalidUpload = await req('/tickets', {
      method: 'POST',
      token: tokens.STUDENT,
      body: invalidImgFd,
    });
    assert.strictEqual(invalidUpload.status, 400);
    assert.strictEqual(invalidUpload.data.code, 'INVALID_FILE_TYPE');
    console.log('✓ Image upload accepts valid PNG and rejects invalid file type (400)');

    // 10. Admin CSV export downloads
    const csvBookings = await req('/export/bookings.csv', { token: tokens.ADMIN });
    assert.strictEqual(csvBookings.status, 200);
    assert.ok(csvBookings.headers.get('content-type').includes('text/csv'));
    assert.ok(csvBookings.data.includes('room_code'));

    const csvTickets = await req('/export/tickets.csv', { token: tokens.ADMIN });
    assert.strictEqual(csvTickets.status, 200);
    assert.ok(csvTickets.data.includes('category'));

    const studentCsvForbidden = await req('/export/bookings.csv', { token: tokens.STUDENT });
    assert.strictEqual(studentCsvForbidden.status, 403);
    console.log('✓ Admin CSV exports download properly (and student receives 403)');

    // 11. Dashboard & Analytics
    const dash = await req('/dashboard/summary', { token: tokens.ADMIN });
    assert.strictEqual(dash.status, 200);
    assert.ok(typeof dash.data.kpis.available_now === 'number');

    const analytics = await req('/analytics', { token: tokens.ADMIN });
    assert.strictEqual(analytics.status, 200);
    assert.ok(Array.isArray(analytics.data.utilization_by_floor));
    console.log('✓ Dashboard summary & Analytics verified');

    console.log('\nALL SMOKE TESTS PASSED');
  } finally {
    server.close();
    seedDatabase();
  }
}

run().catch((err) => {
  console.error('Smoke test failed:', err);
  process.exit(1);
});
