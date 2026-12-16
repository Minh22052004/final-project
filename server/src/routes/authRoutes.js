import { Router } from 'express';
import {
  register,
  login,
  refresh,
  logout,
  getMe,
  updateMe,
  changePassword,
} from '../controllers/authController.js';
import validate from '../middlewares/validate.js';
import { protect, checkPermission } from '../middlewares/authMiddleware.js';
import {
  registerSchema,
  loginSchema,
  updateMeSchema,
  changePasswordSchema,
} from '../validators/authValidator.js';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', logout);

router.get('/me', protect, getMe);
router.patch('/me', protect, checkPermission('profile:manage'), validate(updateMeSchema), updateMe);
router.patch(
  '/change-password',
  protect,
  checkPermission('profile:manage'),
  validate(changePasswordSchema),
  changePassword,
);

export default router;