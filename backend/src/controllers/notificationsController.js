import { getDb } from '../db/database.js';
import { forbiddenError, notFoundError } from '../utils/errors.js';

export function listNotifications(req, res, next) {
  try {
    const db = getDb();
    const notifications = db
      .prepare(
        `SELECT * FROM notifications
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT 20`
      )
      .all(req.user.id);

    const unreadRow = db
      .prepare(`SELECT COUNT(*) AS cnt FROM notifications WHERE user_id = ? AND is_read = 0`)
      .get(req.user.id);

    return res.json({
      notifications: notifications.map((n) => ({
        ...n,
        is_read: Boolean(n.is_read),
      })),
      unread_count: unreadRow?.cnt || 0,
    });
  } catch (err) {
    return next(err);
  }
}

export function markNotificationRead(req, res, next) {
  try {
    const db = getDb();
    const { id } = req.params;
    const row = db.prepare(`SELECT * FROM notifications WHERE id = ?`).get(id);
    if (!row) {
      return next(notFoundError('Notification not found'));
    }
    if (row.user_id !== req.user.id) {
      return next(forbiddenError('Cannot modify another user notification'));
    }

    db.prepare(`UPDATE notifications SET is_read = 1 WHERE id = ?`).run(id);
    return res.json({ ...row, is_read: true });
  } catch (err) {
    return next(err);
  }
}

export function markAllRead(req, res, next) {
  try {
    const db = getDb();
    db.prepare(`UPDATE notifications SET is_read = 1 WHERE user_id = ?`).run(req.user.id);
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
}
