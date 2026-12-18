import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import * as notificationsController from '../controllers/notificationsController.js';

const router = Router();

router.get('/', authenticate, notificationsController.listNotifications);
router.patch('/read-all', authenticate, notificationsController.markAllRead);
router.patch('/:id/read', authenticate, notificationsController.markNotificationRead);

export default router;
