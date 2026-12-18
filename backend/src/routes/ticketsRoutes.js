import { Router } from 'express';
import * as ticketsController from '../controllers/ticketsController.js';
import { authenticate } from '../middleware/auth.js';
import { uploadPhoto } from '../middleware/upload.js';

const router = Router();

router.get('/', authenticate, ticketsController.listTickets);

router.post(
  '/',
  authenticate,
  uploadPhoto.single('photo'),
  ticketsController.createTicket
);

router.patch('/:id', authenticate, ticketsController.updateTicket);

export default router;
