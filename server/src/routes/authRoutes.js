import { Router } from 'express';
import { register, login, refresh, logout, getMe } from '../controllers/authController.js';
import validate from '../middlewares/validate.js';
import { protect } from '../middlewares/authMiddleware.js';
import { registerSchema, loginSchema } from '../validators/authValidator.js';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', protect, getMe); // Phải qua "bảo vệ" protect mới tới được getMe

export default router;