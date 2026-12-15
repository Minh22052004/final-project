// Chạy khi không có route nào khớp với đường dẫn (ví dụ /api/abcxyz)
export const notFound = (req, res, next) => {
  const error = new Error(`Not found - ${req.originalUrl}`);
  res.status(404);
  next(error); // Chuyển lỗi xuống errorHandler bên dưới
};

// Middleware xử lý lỗi: Express nhận ra nó nhờ có ĐỦ 4 tham số (err, req, res, next)
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || (res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || 'Internal Server Error';

  // 1. Trùng dữ liệu unique (ví dụ: 2 người đăng ký cùng email ĐÚNG cùng một lúc)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = `${field} đã tồn tại`;
  }

  // 2. Dữ liệu không đúng quy tắc trong Schema của Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // 3. ID không đúng định dạng của MongoDB (ví dụ: /api/vehicles/abc)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'ID không hợp lệ';
  }

    // 4. Token hết hạn
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Phiên đăng nhập đã hết hạn';
  }

  // 5. Token sai chữ ký / bị sửa đổi / sai định dạng
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token không hợp lệ';
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Chỉ hiện chi tiết lỗi (stack) khi đang lập trình, không lộ ra khi đã deploy
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};