import express from 'express';
import { 
  getRooms, 
  getRoomById, 
  createRoom, 
  updateRoom, 
  deleteRoom 
} from '../controllers/roomController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Public read, Admin-only write
router.route('/')
  .get(getRooms)
  .post(protect, adminOnly, createRoom);

router.route('/:id')
  .get(getRoomById)
  .put(protect, adminOnly, updateRoom)
  .delete(protect, adminOnly, deleteRoom);

export default router;

