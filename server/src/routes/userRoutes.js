import { Router } from 'express';
import { getUsers } from '../controllers/userController.js';
import { protect, checkPermission } from '../middlewares/authMiddleware.js';

const router = Router();

// Áp dụng cho MỌI route bên dưới: phải đăng nhập VÀ có quyền 'user:manage' theo Permission Matrix
router.use(protect, checkPermission('user:manage'));

router.get('/', getUsers);

export default router;