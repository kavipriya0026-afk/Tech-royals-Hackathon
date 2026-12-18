import { Router } from 'express';
import { body } from 'express-validator';
import * as roomsController from '../controllers/roomsController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { ROOM_STATUSES } from '../utils/constants.js';

const router = Router();

router.get('/', authenticate, roomsController.listRooms);
router.get('/:id', authenticate, roomsController.getRoomById);

router.post(
  '/',
  authenticate,
  requireRole('ADMIN'),
  [
    body('building').optional().isString().trim().notEmpty(),
    body('floor').isInt({ min: 1, max: 20 }).withMessage('Valid floor number is required'),
    body('room_code').isString().trim().notEmpty().withMessage('room_code is required'),
    body('capacity').isInt({ min: 1, max: 1000 }).withMessage('Valid capacity is required'),
    body('facilities').optional().isArray().withMessage('facilities must be an array'),
    body('status').optional().isIn(ROOM_STATUSES).withMessage('Invalid room status'),
  ],
  handleValidation,
  roomsController.createRoom
);

router.patch(
  '/:id',
  authenticate,
  requireRole('ADMIN'),
  [
    body('building').optional().isString().trim().notEmpty(),
    body('floor').optional().isInt({ min: 1, max: 20 }),
    body('room_code').optional().isString().trim().notEmpty(),
    body('capacity').optional().isInt({ min: 1, max: 1000 }),
    body('facilities').optional().isArray(),
    body('status').optional().isIn(ROOM_STATUSES),
  ],
  handleValidation,
  roomsController.updateRoom
);

router.delete('/:id', authenticate, requireRole('ADMIN'), roomsController.deleteRoom);

export default router;
