import express from 'express';
import {
  getRazorpayKey,
  createBookingOrder,
  createAppointmentOrder,
  verifyPayment,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public key retrieval
router.get('/key', getRazorpayKey);

// Protected order creation & verification endpoints
router.post('/booking/:bookingId/order', protect, createBookingOrder);
router.post('/appointment/:appointmentId/order', protect, createAppointmentOrder);
router.post('/verify', protect, verifyPayment);

export default router;
