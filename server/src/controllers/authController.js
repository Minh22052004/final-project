import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { generateAccessToken } from '../utils/generateToken.js';

// @desc    Đăng ký tài khoản khách hàng
// @route   POST /api/auth/register
// @access  Public (ai cũng gọi được)
export const register = async (req, res) => {
  // Lấy dữ liệu đã được validate làm sạch. Chú ý: KHÔNG lấy role
  const { name, email, password, phone } = req.body;

  // 1. Kiểm tra email đã tồn tại chưa
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email đã được sử dụng', 409);
  }

  // 2. Tạo user. Mật khẩu sẽ tự được băm nhờ pre('save') trong Model
  const user = await User.create({ name, email, password, phone });

  // 3. Tạo token và trả về
  const accessToken = generateAccessToken(user);

  res.status(201).json({
    success: true,
    message: 'Đăng ký thành công',
    data: { user, accessToken }, // user tự động bị xóa password nhờ toJSON
  });
};

// @desc    Đăng nhập
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  const { email, password } = req.body;

  // 1. Tìm user theo email, lấy THÊM trường password (vì mặc định bị ẩn)
  const user = await User.findOne({ email }).select('+password');

  // 2. Không có user HOẶC sai mật khẩu -> cùng MỘT thông báo chung
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Email hoặc mật khẩu không đúng', 401);
  }

  // 3. Tài khoản bị khóa
  if (!user.isActive) {
    throw new AppError('Tài khoản đã bị khóa, vui lòng liên hệ quản trị viên', 403);
  }

  // 4. Tạo token và trả về
  const accessToken = generateAccessToken(user);

  res.json({
    success: true,
    message: 'Đăng nhập thành công',
    data: { user, accessToken },
  });
};