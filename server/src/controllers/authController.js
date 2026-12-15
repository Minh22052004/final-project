import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { generateAccessToken, generateRefreshToken } from '../utils/generateToken.js';

const REFRESH_COOKIE_NAME = 'refreshToken';

// Cấu hình cookie chứa refresh token
const cookieBaseOptions = {
  httpOnly: true, // JavaScript phía trình duyệt KHÔNG đọc được -> chống XSS
  secure: process.env.NODE_ENV === 'production', // Khi deploy: chỉ gửi qua HTTPS
  sameSite: 'lax', // Hạn chế trang web lạ lợi dụng cookie (chống CSRF)
  path: '/api/auth', // Cookie CHỈ được gửi kèm các yêu cầu tới /api/auth/...
};

const refreshCookieOptions = {
  ...cookieBaseOptions,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày (tính bằng mili giây), khớp với JWT_REFRESH_EXPIRES_IN
};

// Hàm dùng chung: tạo 2 token, gắn cookie, trả kết quả
const sendAuthResponse = (res, user, statusCode, message) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions);

  res.status(statusCode).json({
    success: true,
    message,
    data: { user, accessToken }, // refreshToken KHÔNG nằm trong JSON, chỉ nằm trong cookie
  });
};

// @desc    Đăng ký tài khoản khách hàng
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email đã được sử dụng', 409);
  }

  const user = await User.create({ name, email, password, phone });
  sendAuthResponse(res, user, 201, 'Đăng ký thành công');
};

// @desc    Đăng nhập
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Email hoặc mật khẩu không đúng', 401);
  }
  if (!user.isActive) {
    throw new AppError('Tài khoản đã bị khóa, vui lòng liên hệ quản trị viên', 403);
  }

  sendAuthResponse(res, user, 200, 'Đăng nhập thành công');
};

// @desc    Đổi refresh token (trong cookie) lấy access token mới
// @route   POST /api/auth/refresh
// @access  Public (cần cookie refreshToken)
export const refresh = async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME];
  if (!token) {
    throw new AppError('Vui lòng đăng nhập', 401);
  }

  // Kiểm tra chữ ký bằng khóa REFRESH (khác khóa access)
  const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

  const user = await User.findById(decoded.id);

  // User bị xóa, bị khóa, hoặc đã đăng xuất (tokenVersion đã tăng) -> từ chối
  if (!user || !user.isActive || user.tokenVersion !== decoded.tokenVersion) {
    res.clearCookie(REFRESH_COOKIE_NAME, cookieBaseOptions);
    throw new AppError('Phiên đăng nhập không còn hiệu lực, vui lòng đăng nhập lại', 401);
  }

  // Cấp access token mới + refresh token mới (gia hạn thêm 7 ngày)
  sendAuthResponse(res, user, 200, 'Làm mới phiên đăng nhập thành công');
};

// @desc    Đăng xuất
// @route   POST /api/auth/logout
// @access  Public (để vẫn đăng xuất được cả khi access token đã hết hạn)
export const logout = async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME];

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      // "Đổi ổ khóa": tăng tokenVersion -> mọi refresh token cũ hết hiệu lực
      await User.findByIdAndUpdate(decoded.id, { $inc: { tokenVersion: 1 } });
    } catch {
      // Token hỏng hoặc hết hạn: không sao, vẫn xóa cookie bên dưới
    }
  }

  res.clearCookie(REFRESH_COOKIE_NAME, cookieBaseOptions);
  res.json({ success: true, message: 'Đăng xuất thành công' });
};

// @desc    Lấy thông tin người dùng đang đăng nhập
// @route   GET /api/auth/me
// @access  Private (cần đăng nhập)
export const getMe = async (req, res) => {
  // req.user đã được middleware protect tìm sẵn
  res.json({ success: true, data: { user: req.user } });
};