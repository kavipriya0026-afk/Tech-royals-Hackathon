import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import * as dashboardController from '../controllers/dashboardController.js';

const router = Router();

router.get('/dashboard/summary', authenticate, dashboardController.getDashboardSummary);
router.get('/analytics', authenticate, requireRole('ADMIN'), dashboardController.getAnalytics);
router.get(
  '/export/bookings.csv',
  authenticate,
  requireRole('ADMIN'),
  dashboardController.exportBookingsCsv
);
router.get(
  '/export/tickets.csv',
  authenticate,
  requireRole('ADMIN'),
  dashboardController.exportTicketsCsv
);

export default router;
