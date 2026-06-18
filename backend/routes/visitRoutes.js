import express from 'express';
import {
  scheduleVisit,
  getOwnerVisits,
  getCustomerVisits,
  updateVisitStatus,
} from '../controllers/visitController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // protect all visit routes

router.post('/', authorize('customer'), scheduleVisit);
router.get('/owner', authorize('owner', 'admin'), getOwnerVisits);
router.get('/customer', authorize('customer'), getCustomerVisits);
router.put('/:id', authorize('owner', 'admin'), updateVisitStatus);

export default router;
