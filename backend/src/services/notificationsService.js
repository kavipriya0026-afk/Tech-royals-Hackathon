import crypto from 'crypto';

export function createNotification(db, { userId, type, message, link = null }) {
  const id = `ntf-${crypto.randomUUID().slice(0, 8)}`;
  db.prepare(
    `INSERT INTO notifications (id, user_id, type, message, link, is_read, created_at)
     VALUES (?, ?, ?, ?, ?, 0, ?)`
  ).run(id, userId, type, message, link, new Date().toISOString());
  return id;
}

export function notifyAdmins(db, { type, message, link = null }) {
  const admins = db.prepare(`SELECT id FROM users WHERE role = 'ADMIN'`).all();
  for (const admin of admins) {
    createNotification(db, { userId: admin.id, type, message, link });
  }
}
