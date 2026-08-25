import express from 'express';
import { getCustomersAdmin } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// GET /api/admin/customers (Admin only)
router.get('/', protect, adminOnly, getCustomersAdmin);

export default router;
