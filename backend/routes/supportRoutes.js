import express from 'express';
import {
  createTicket,
  getCustomerTickets,
  getAdminTickets,
  getTicketDetails,
  replyTicket,
  resolveTicket,
} from '../controllers/supportController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // protect all support routes

router.post('/', authorize('customer'), createTicket);
router.get('/customer', authorize('customer'), getCustomerTickets);
router.get('/admin', authorize('admin'), getAdminTickets);
router.get('/:id', getTicketDetails);
router.post('/:id/reply', replyTicket);
router.put('/:id/resolve', authorize('admin'), resolveTicket);

export default router;
