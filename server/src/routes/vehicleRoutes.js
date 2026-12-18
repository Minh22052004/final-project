import { Router } from 'express';
import {
  getVehicles,
  getVehicleDetail,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from '../controllers/vehicleController.js';
import { protect, checkPermission } from '../middlewares/authMiddleware.js';
import validate from '../middlewares/validate.js';
import { createVehicleSchema, updateVehicleSchema } from '../validators/vehicleValidator.js';

const router = Router();

// Public
router.get('/', getVehicles);
router.get('/:idOrSlug', getVehicleDetail);

// Admin only (vehicle:manage)
router.post('/', protect, checkPermission('vehicle:manage'), validate(createVehicleSchema), createVehicle);
router.patch('/:id', protect, checkPermission('vehicle:manage'), validate(updateVehicleSchema), updateVehicle);
router.delete('/:id', protect, checkPermission('vehicle:manage'), deleteVehicle);

export default router;