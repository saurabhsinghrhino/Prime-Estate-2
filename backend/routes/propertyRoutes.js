import express from 'express';
import {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  getOwnerProperties,
  getPropertyAnalytics,
  toggleSaveProperty,
} from '../controllers/propertyController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

router.get('/', getProperties);
router.get('/my-listings', protect, authorize('owner', 'admin'), getOwnerProperties);
router.get('/analytics/:id', protect, authorize('owner', 'admin'), getPropertyAnalytics);
router.post('/save/:id', protect, authorize('customer'), toggleSaveProperty);

router.get('/:id', getProperty);

router.post(
  '/',
  protect,
  authorize('owner', 'admin'),
  upload.array('images', 10), // Allow up to 10 images
  createProperty
);

router.put(
  '/:id',
  protect,
  authorize('owner', 'admin'),
  upload.array('images', 10),
  updateProperty
);

router.delete('/:id', protect, authorize('owner', 'admin'), deleteProperty);

export default router;
