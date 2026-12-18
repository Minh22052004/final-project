import { Router } from 'express';
import { uploadImages, deleteImage } from '../controllers/uploadController.js';
import { protect, checkPermission } from '../middlewares/authMiddleware.js';
import { uploadImagesMiddleware } from '../middlewares/uploadMiddleware.js';

const router = Router();

// Chỉ tài khoản có quyền vehicle:manage (Admin) mới được upload/xóa ảnh
router.use(protect, checkPermission('vehicle:manage'));

router.post('/images', uploadImagesMiddleware, uploadImages);
router.delete('/images', deleteImage);

export default router;