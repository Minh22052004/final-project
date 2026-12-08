import { Router } from 'express';
import { register, login } from '../controllers/authController.js';
import validate from '../middlewares/validate.js';
import { registerSchema, loginSchema } from '../validators/authValidator.js';

const router = Router(); // Tạo một "nhóm đường dẫn" riêng cho xác thực

// Yêu cầu đi qua theo thứ tự: validate (kiểm tra) -> controller (xử lý)
router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);

export default router;