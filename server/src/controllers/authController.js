import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { generateAccessToken, generateRefreshToken } from '../utils/generateToken.js';

const REFRESH_COOKIE_NAME = 'refreshToken';

const isProd = process.env.NODE_ENV === 'production';

// Cấu hình cookie chứa refresh token
const cookieBaseOptions = {
  httpOnly: true, // JavaScript phía trình duyệt KHÔNG đọc được -> chống XSS
  secure: isProd, // Khi deploy: chỉ gửi qua HTTPS
  sameSite: isProd ? 'none' : 'lax', // Hạn chế trang web lạ lợi dụng cookie (chống CSRF)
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

// @desc    Cập nhật hồ sơ của chính mình (Ownership: chỉ dùng req.user._id)
// @route   PATCH /api/auth/me
// @access  Private (profile:manage)
export const updateMe = async (req, res) => {
  const { name, phone } = req.body;

  // CHÚ Ý BẢO MẬT: chỉ cho phép sửa name và phone, TUYỆT ĐỐI không cho sửa role hay isActive
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone },
    { returnDocument: 'after', runValidators: true }, // returnDocument: 'after' trả về bản ghi SAU khi sửa
  );

  res.json({
    success: true,
    message: 'Cập nhật hồ sơ thành công',
    data: { user },
  });
};

// @desc    Đổi mật khẩu của chính mình
// @route   PATCH /api/auth/change-password
// @access  Private (profile:manage)
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // Lấy thêm trường password để đối chiếu mật khẩu hiện tại
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    throw new AppError('Mật khẩu hiện tại không đúng', 400);
  }

  user.password = newPassword; // pre('save') trong Model User sẽ tự băm mật khẩu mới
  user.tokenVersion += 1;      // Vô hiệu hóa các phiên đăng nhập cũ ở thiết bị khác
  await user.save();

  // Cấp lại cặp token mới cho chính thiết bị đang thao tác
  sendAuthResponse(res, user, 200, 'Đổi mật khẩu thành công');
};