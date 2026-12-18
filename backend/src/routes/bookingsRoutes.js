import { Router } from 'express';
import { body } from 'express-validator';
import * as bookingsController from '../controllers/bookingsController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

router.get('/', authenticate, bookingsController.listBookings);

router.post(
  '/',
  authenticate,
  [
    body('room_id').isString().notEmpty().withMessage('room_id is required'),
    body('date').isString().notEmpty().withMessage('date is required'),
    body('start_time').isString().notEmpty().withMessage('start_time is required'),
    body('end_time').isString().notEmpty().withMessage('end_time is required'),
    body('purpose').isString().trim().notEmpty().withMessage('purpose is required'),
  ],
  handleValidation,
  bookingsController.createBooking
);

router.patch('/:id/cancel', authenticate, bookingsController.cancelBooking);

export default router;
