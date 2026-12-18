import Brand from '../models/Brand.js';
import Vehicle from '../models/Vehicle.js';
import AppError from '../utils/AppError.js';

// @desc    Lấy danh sách hãng xe
// @route   GET /api/brands
// @access  Public
export const getBrands = async (req, res) => {
  const filter = req.query.includeInactive === 'true' ? {} : { isActive: true };
  const brands = await Brand.find(filter).sort({ name: 1 }); // Sắp xếp A -> Z
  res.json({ success: true, data: { brands, total: brands.length } });
};

// @desc    Lấy chi tiết 1 hãng xe
// @route   GET /api/brands/:id
// @access  Public
export const getBrandById = async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) {
    throw new AppError('Không tìm thấy hãng xe', 404);
  }
  res.json({ success: true, data: { brand } });
};

// @desc    Tạo hãng xe mới
// @route   POST /api/brands
// @access  Private (vehicle:manage)
export const createBrand = async (req, res) => {
  const brand = await Brand.create(req.body);
  res.status(201).json({
    success: true,
    message: 'Tạo hãng xe thành công',
    data: { brand },
  });
};

// @desc    Cập nhật hãng xe
// @route   PATCH /api/brands/:id
// @access  Private (vehicle:manage)
export const updateBrand = async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) {
    throw new AppError('Không tìm thấy hãng xe', 404);
  }

  // Dùng Object.assign + save() để hook pre('validate') tự cập nhật lại slug nếu đổi tên
  Object.assign(brand, req.body);
  await brand.save();

  res.json({
    success: true,
    message: 'Cập nhật hãng xe thành công',
    data: { brand },
  });
};

// @desc    Xóa hãng xe (chặn xóa nếu vẫn còn mẫu xe thuộc hãng này)
// @route   DELETE /api/brands/:id
// @access  Private (vehicle:manage)
export const deleteBrand = async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) {
    throw new AppError('Không tìm thấy hãng xe', 404);
  }

  // Kiểm tra toàn vẹn dữ liệu: không cho xóa hãng khi đang có xe gắn với nó
  const hasVehicles = await Vehicle.exists({ brand: brand._id });
  if (hasVehicles) {
    throw new AppError('Không thể xóa hãng xe đang có mẫu xe trong hệ thống', 409);
  }

  await brand.deleteOne();
  res.json({ success: true, message: 'Đã xóa hãng xe' });
};