import express from 'express';
import {
  createAppointment,
  checkAppointmentAvailability,
  getMyAppointments,
  getAppointmentById,
  cancelAppointment,
} from '../controllers/appointmentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Real-time slot availability check (public)
router.get('/check-availability', checkAppointmentAvailability);

// User appointment routes (protected)
router.post('/', protect, createAppointment);
router.get('/my', protect, getMyAppointments);
router.get('/:id', protect, getAppointmentById);
router.patch('/:id/cancel', protect, cancelAppointment);

export default router;
