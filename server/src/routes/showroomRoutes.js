import { Router } from 'express';
import {
  getShowrooms,
  getShowroomById,
  createShowroom,
  updateShowroom,
  deleteShowroom,
} from '../controllers/showroomController.js';
import { protect, checkPermission } from '../middlewares/authMiddleware.js';
import validate from '../middlewares/validate.js';
import { createShowroomSchema, updateShowroomSchema } from '../validators/showroomValidator.js';

const router = Router();

// Public
router.get('/', getShowrooms);
router.get('/:id', getShowroomById);

// Admin only (showroom:manage theo Permission Matrix)
router.post('/', protect, checkPermission('showroom:manage'), validate(createShowroomSchema), createShowroom);
router.patch('/:id', protect, checkPermission('showroom:manage'), validate(updateShowroomSchema), updateShowroom);
router.delete('/:id', protect, checkPermission('showroom:manage'), deleteShowroom);

export default router;