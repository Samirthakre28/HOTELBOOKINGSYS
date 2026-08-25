import express from 'express';
import { 
  getServices, 
  getServiceById, 
  createService, 
  updateService, 
  deleteService 
} from '../controllers/serviceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Public read, Admin-only write
router.route('/')
  .get(getServices)
  .post(protect, adminOnly, createService);

router.route('/:id')
  .get(getServiceById)
  .put(protect, adminOnly, updateService)
  .delete(protect, adminOnly, deleteService);

export default router;

