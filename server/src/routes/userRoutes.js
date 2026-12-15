import { Router } from 'express';
import { getUsers } from '../controllers/userController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = Router();

// Áp dụng cho MỌI route bên dưới: phải đăng nhập VÀ phải là admin
router.use(protect, authorize('admin'));

router.get('/', getUsers);

export default router;