import jwt from 'jsonwebtoken';

// Tạo access token (vòng đeo tay) cho user
export const generateAccessToken = (user) =>
  jwt.sign(
    { id: user._id.toString(), role: user.role }, // Payload: CHỈ chứa id và role, KHÔNG có mật khẩu
    process.env.JWT_ACCESS_SECRET, // Khóa bí mật để ký (con dấu chống giả)
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' }, // Hạn sử dụng
  );

// Refresh token (thẻ thành viên): sống dài, CHỈ dùng để xin access token mới
export const generateRefreshToken = (user) =>
  jwt.sign(
    { id: user._id.toString(), tokenVersion: user.tokenVersion },
    process.env.JWT_REFRESH_SECRET, // Khóa KHÁC với access token
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' },
  );