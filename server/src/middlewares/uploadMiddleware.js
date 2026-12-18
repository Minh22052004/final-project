import multer from 'multer';
import AppError from '../utils/AppError.js';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true); // Hợp lệ -> nhận file
  } else {
    cb(new AppError('Chỉ chấp nhận ảnh định dạng JPG, PNG hoặc WEBP', 400));
  }
};

// memoryStorage: giữ ảnh tạm trong RAM rồi đẩy thẳng lên Cloudinary (không tạo file rác trên đĩa)
export const uploadImagesMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // Tối đa 5MB mỗi ảnh
    files: 10,                 // Tối đa 10 ảnh mỗi lần upload
  },
  fileFilter,
}).array('images', 10); // Tên trường (field name) client gửi lên phải là "images"