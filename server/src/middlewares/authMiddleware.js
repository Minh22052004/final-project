import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

// ===== PROTECT: kiểm tra "vòng đeo tay" (đã đăng nhập chưa?) =====
export const protect = async (req, res, next) => {
  // 1. Lấy token từ header. Quy ước chuẩn: "Authorization: Bearer <token>"
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new AppError('Vui lòng đăng nhập để tiếp tục', 401);
  }
  const token = authHeader.split(' ')[1]; // Tách lấy phần sau chữ "Bearer "

  // 2. Kiểm tra chữ ký và hạn dùng. Sai hoặc hết hạn -> jwt tự ném lỗi
  const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

  // 3. Tìm user trong database (để biết user còn tồn tại / bị khóa chưa)
  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError('Tài khoản không còn tồn tại', 401);
  }
  if (!user.isActive) {
    throw new AppError('Tài khoản đã bị khóa', 403);
  }

  // 4. Gắn user vào req để các controller phía sau dùng
  req.user = user;
  next();
};

// ===== AUTHORIZE: kiểm tra vai trò (có được phép không?) =====
// Dùng: authorize('admin') hoặc authorize('admin', 'sales')
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new AppError('Bạn không có quyền thực hiện thao tác này', 403);
  }
  next();
};