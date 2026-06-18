import express from 'express';
import {
  createEnquiry,
  getOwnerEnquiries,
  getCustomerEnquiries,
  updateEnquiryStatus,
} from '../controllers/enquiryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // protect all enquiry routes

router.post('/', authorize('customer'), createEnquiry);
router.get('/owner', authorize('owner', 'admin'), getOwnerEnquiries);
router.get('/customer', authorize('customer'), getCustomerEnquiries);
router.put('/:id', authorize('owner', 'admin'), updateEnquiryStatus);

export default router;
