import mongoose from 'mongoose';
import Brand from '../models/Brand.js';
import Vehicle from '../models/Vehicle.js';
import AppError from '../utils/AppError.js';

// @desc    Lấy danh sách mẫu xe (Tuần 4 sẽ bổ sung lọc đa tiêu chí & phân trang)
// @route   GET /api/vehicles
// @access  Public
export const getVehicles = async (req, res) => {
  const filter = req.query.includeInactive === 'true' ? {} : { isActive: true };

  // populate('brand', ...): tự động nối thông tin hãng xe (name, slug, logo) thay vì chỉ trả _id
  const vehicles = await Vehicle.find(filter)
    .populate('brand', 'name slug logo')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: { vehicles, total: vehicles.length },
  });
};

// @desc    Lấy chi tiết 1 mẫu xe theo ID hoặc Slug (VD: /api/vehicles/mazda-cx-5)
// @route   GET /api/vehicles/:idOrSlug
// @access  Public
export const getVehicleDetail = async (req, res) => {
  const { idOrSlug } = req.params;

  const query = mongoose.isValidObjectId(idOrSlug)
    ? { _id: idOrSlug }
    : { slug: idOrSlug.toLowerCase() };

  const vehicle = await Vehicle.findOne(query).populate('brand', 'name slug logo country');
  if (!vehicle) {
    throw new AppError('Không tìm thấy mẫu xe', 404);
  }

  res.json({ success: true, data: { vehicle } });
};

// @desc    Thêm mẫu xe mới
// @route   POST /api/vehicles
// @access  Private (vehicle:manage)
export const createVehicle = async (req, res) => {
  const brandExists = await Brand.exists({ _id: req.body.brand });
  if (!brandExists) {
    throw new AppError('Hãng xe không tồn tại', 404);
  }

  const vehicle = await Vehicle.create(req.body);
  await vehicle.populate('brand', 'name slug logo');

  res.status(201).json({
    success: true,
    message: 'Thêm mẫu xe thành công',
    data: { vehicle },
  });
};

// @desc    Cập nhật mẫu xe
// @route   PATCH /api/vehicles/:id
// @access  Private (vehicle:manage)
export const updateVehicle = async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) {
    throw new AppError('Không tìm thấy mẫu xe', 404);
  }

  if (req.body.brand) {
    const brandExists = await Brand.exists({ _id: req.body.brand });
    if (!brandExists) {
      throw new AppError('Hãng xe không tồn tại', 404);
    }
  }

  // QUAN TRỌNG: dùng Object.assign + save() (KHÔNG dùng findByIdAndUpdate)
  // để hook pre('validate') tự tính lại minPrice, maxPrice, seatsList, slug!
  Object.assign(vehicle, req.body);
  await vehicle.save();
  await vehicle.populate('brand', 'name slug logo');

  res.json({
    success: true,
    message: 'Cập nhật mẫu xe thành công',
    data: { vehicle },
  });
};

// @desc    Xóa mẫu xe
// @route   DELETE /api/vehicles/:id
// @access  Private (vehicle:manage)
export const deleteVehicle = async (req, res) => {
  const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
  if (!vehicle) {
    throw new AppError('Không tìm thấy mẫu xe', 404);
  }

  res.json({ success: true, message: 'Đã xóa mẫu xe' });
};