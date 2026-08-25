import express from 'express';
import {
  getAllBookingsAdmin,
  updateBookingStatusAdmin,
} from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Admin-only booking management routes
router.use(protect, adminOnly);

router.get('/', getAllBookingsAdmin);
router.patch('/:id/status', updateBookingStatusAdmin);

export default router;
