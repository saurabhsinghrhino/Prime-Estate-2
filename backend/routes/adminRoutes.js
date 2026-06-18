import express from 'express';
import {
  getGlobalAnalytics,
  getAllUsers,
  toggleBlockUser,
  changeUserRole,
  updateListingStatus,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin')); // protect all routes, only admins allowed

router.get('/analytics', getGlobalAnalytics);
router.get('/users', getAllUsers);
router.put('/users/:id/block', toggleBlockUser);
router.put('/users/:id/role', changeUserRole);
router.put('/properties/:id/status', updateListingStatus);

export default router;
