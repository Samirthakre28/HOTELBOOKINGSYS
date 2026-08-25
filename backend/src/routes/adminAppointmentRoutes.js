import express from 'express';
import {
  getAllAppointmentsAdmin,
  updateAppointmentStatusAdmin,
} from '../controllers/appointmentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Admin-only appointment management routes
router.use(protect, adminOnly);

router.get('/', getAllAppointmentsAdmin);
router.patch('/:id/status', updateAppointmentStatusAdmin);

export default router;
