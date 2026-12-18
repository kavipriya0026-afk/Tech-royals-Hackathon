import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate, requireRole } from '../middleware/auth.js';
import * as usersController from '../controllers/usersController.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

router.get('/', authenticate, requireRole('ADMIN'), usersController.listUsers);
router.post(
  '/',
  authenticate,
  requireRole('ADMIN'),
  [
    body('name').isString().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isString().isLength({ min: 6, max: 100 }).withMessage('Password must be 6-100 characters'),
    body('department').optional().isString().withMessage('Department must be text'),
    body('employee_id').optional({ values: 'null' }).isString().trim().withMessage('Employee ID must be text'),
  ],
  handleValidation,
  usersController.createStaff
);

export default router;
