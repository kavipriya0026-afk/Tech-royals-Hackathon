import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import * as authController from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      message: 'Too many login attempts from this IP. Please try again in a minute.',
      code: 'RATE_LIMITED',
    });
  },
});

router.post(
  '/login',
  loginLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isString().notEmpty().withMessage('Password is required'),
  ],
  handleValidation,
  authController.login
);

router.post(
  '/register',
  [
    body('name').isString().trim().isLength({ min: 2 }).withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isString().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role')
      .optional()
      .isIn(['STUDENT', 'FACULTY'])
      .withMessage('Role must be STUDENT or FACULTY'),
    body('department').optional().isString(),
  ],
  handleValidation,
  authController.register
);

router.get('/me', authenticate, authController.me);

export default router;
