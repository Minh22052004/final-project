import Showroom from '../models/Showroom.js';
import AppError from '../utils/AppError.js';

// @desc    Lấy danh sách showroom
// @route   GET /api/showrooms
// @access  Public
export const getShowrooms = async (req, res) => {
  const filter = req.query.includeInactive === 'true' ? {} : { isActive: true };
  const showrooms = await Showroom.find(filter).sort({ createdAt: 1 });
  res.json({ success: true, data: { showrooms, total: showrooms.length } });
};

// @desc    Lấy chi tiết 1 showroom
// @route   GET /api/showrooms/:id
// @access  Public
export const getShowroomById = async (req, res) => {
  const showroom = await Showroom.findById(req.params.id);
  if (!showroom) {
    throw new AppError('Không tìm thấy showroom', 404);
  }
  res.json({ success: true, data: { showroom } });
};

// @desc    Tạo showroom mới
// @route   POST /api/showrooms
// @access  Private (showroom:manage)
export const createShowroom = async (req, res) => {
  const showroom = await Showroom.create(req.body);
  res.status(201).json({
    success: true,
    message: 'Thêm showroom thành công',
    data: { showroom },
  });
};

// @desc    Cập nhật showroom
// @route   PATCH /api/showrooms/:id
// @access  Private (showroom:manage)
export const updateShowroom = async (req, res) => {
  const showroom = await Showroom.findById(req.params.id);
  if (!showroom) {
    throw new AppError('Không tìm thấy showroom', 404);
  }

  Object.assign(showroom, req.body);
  await showroom.save();

  res.json({
    success: true,
    message: 'Cập nhật showroom thành công',
    data: { showroom },
  });
};

// @desc    Xóa showroom
// @route   DELETE /api/showrooms/:id
// @access  Private (showroom:manage)
export const deleteShowroom = async (req, res) => {
  const showroom = await Showroom.findByIdAndDelete(req.params.id);
  if (!showroom) {
    throw new AppError('Không tìm thấy showroom', 404);
  }
  res.json({ success: true, message: 'Đã xóa showroom' });
};