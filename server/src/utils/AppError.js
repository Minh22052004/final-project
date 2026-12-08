// Lớp lỗi tự định nghĩa: mang theo cả thông báo VÀ mã trạng thái HTTP
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message); // Gọi hàm khởi tạo của Error gốc để lưu message
    this.statusCode = statusCode;
  }
}

export default AppError;