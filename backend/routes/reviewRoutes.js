import express from 'express';
import {
  addReview,
  getPropertyReviews,
  getAllReviews,
  moderateReview,
  deleteReview,
} from '../controllers/reviewController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/property/:propertyId', getPropertyReviews);

router.post('/:propertyId', protect, authorize('customer'), addReview);
router.get('/', protect, authorize('admin'), getAllReviews);
router.put('/moderate/:id', protect, authorize('admin'), moderateReview);
router.delete('/:id', protect, deleteReview);

export default router;
