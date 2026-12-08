// Middleware dùng chung: nhận vào một schema, trả về một middleware kiểm tra req.body
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body); // Kiểm tra, KHÔNG ném lỗi mà trả về kết quả

  if (!result.success) {
    // Dữ liệu sai -> trả lỗi 400 kèm danh sách lỗi của từng trường
    return res.status(400).json({
      success: false,
      message: 'Dữ liệu không hợp lệ',
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  req.body = result.data; // Thay bằng dữ liệu đã được làm sạch (trim, lowercase, bỏ trường lạ)
  next(); // Hợp lệ -> cho đi tiếp tới controller
};

export default validate;