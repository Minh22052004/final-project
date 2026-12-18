import { Router } from 'express';
import {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
} from '../controllers/brandController.js';
import { protect, checkPermission } from '../middlewares/authMiddleware.js';
import validate from '../middlewares/validate.js';
import { createBrandSchema, updateBrandSchema } from '../validators/vehicleValidator.js';

const router = Router();

// Public: ai cũng xem được danh sách và chi tiết hãng
router.get('/', getBrands);
router.get('/:id', getBrandById);

// Admin only (vehicle:manage)
router.post('/', protect, checkPermission('vehicle:manage'), validate(createBrandSchema), createBrand);
router.patch('/:id', protect, checkPermission('vehicle:manage'), validate(updateBrandSchema), updateBrand);
router.delete('/:id', protect, checkPermission('vehicle:manage'), deleteBrand);

export default router;