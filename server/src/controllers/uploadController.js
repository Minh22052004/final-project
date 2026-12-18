import AppError from '../utils/AppError.js';
import { uploadBufferToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';

// @desc    Upload 1 hoặc nhiều ảnh lên Cloudinary
// @route   POST /api/uploads/images
// @access  Private (vehicle:manage)
export const uploadImages = async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new AppError('Vui lòng chọn ít nhất 1 ảnh để upload', 400);
  }

  // Cho phép chỉ định thư mục con (VD: ?folder=brands hoặc mặc định vehicles)
  const subFolder = req.query.folder === 'brands' ? 'brands' : 'vehicles';
  const folder = `car-showroom/${subFolder}`;

  // Promise.all: upload tất cả các ảnh SONG SONG cho nhanh
  const images = await Promise.all(
    req.files.map((file) => uploadBufferToCloudinary(file.buffer, folder)),
  );

  res.status(201).json({
    success: true,
    message: `Đã upload thành công ${images.length} ảnh`,
    data: { images },
  });
};

// @desc    Xóa 1 ảnh trên Cloudinary theo publicId
// @route   DELETE /api/uploads/images
// @access  Private (vehicle:manage)
export const deleteImage = async (req, res) => {
  const { publicId } = req.body;
  if (!publicId) {
    throw new AppError('Vui lòng cung cấp publicId của ảnh cần xóa', 400);
  }

  await deleteFromCloudinary(publicId);
  res.json({ success: true, message: 'Đã xóa ảnh khỏi Cloudinary' });
};