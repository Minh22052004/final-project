import mongoose from 'mongoose';
import Brand from '../models/Brand.js';
import Vehicle from '../models/Vehicle.js';
import AppError from '../utils/AppError.js';

// Thoát các ký tự đặc biệt của Regex (VD: ".", "+", "?") để tránh lỗi và chống tấn công ReDoS
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Tách chuỗi phân cách bằng dấu phẩy: "suv,mpv" -> ['suv', 'mpv']
const parseCsv = (value) =>
  String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

// Bảng ánh xạ kiểu sắp xếp cho phép (whitelist - không bao giờ truyền thẳng input của khách vào sort)
const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  price_asc: { minPrice: 1 },
  price_desc: { minPrice: -1 },
  mileage_asc: { mileageKm: 1 }, // ODO thấp nhất lên đầu
  year_desc: { modelYear: -1 },  // Đời mới nhất lên đầu
  name_asc: { name: 1 },
};

// @desc    Lấy danh sách mẫu xe (hỗ trợ tìm kiếm, lọc đa tiêu chí, sắp xếp, phân trang)
// @route   GET /api/vehicles
// @access  Public
export const getVehicles = async (req, res) => {
  const {
    q,
    brand,
    bodyType,
    minPrice,
    maxPrice,
    seats,
    fuelType,
    transmission,
    origin,
    condition,
    stockStatus,
    maxMileage,
    featured,
    includeInactive,
    sort = 'newest',
  } = req.query;

  const filter = includeInactive === 'true' ? {} : { isActive: true };

  // 1. Lọc xe nổi bật (dùng cho Trang chủ)
  if (featured === 'true') {
    filter.isFeatured = true;
  }

  // 2. Lọc theo hãng xe (hỗ trợ truyền ObjectId HOẶC slug, nhiều hãng cách nhau bởi dấu phẩy)
  if (brand) {
    const brandTokens = parseCsv(brand);
    const objectIds = brandTokens.filter((t) => mongoose.isValidObjectId(t));
    const slugs = brandTokens.filter((t) => !mongoose.isValidObjectId(t)).map((s) => s.toLowerCase());

    const matchedIds = [...objectIds];
    if (slugs.length > 0) {
      const matchedBrands = await Brand.find({ slug: { $in: slugs } }).select('_id');
      matchedIds.push(...matchedBrands.map((b) => b._id));
    }

    // Nếu người dùng lọc theo 1 hãng không tồn tại -> trả danh sách rỗng luôn
    if (matchedIds.length === 0) {
      return res.json({
        success: true,
        data: { vehicles: [], total: 0, pagination: { page: 1, limit: 9, total: 0, totalPages: 0 } },
      });
    }
    filter.brand = { $in: matchedIds };
  }

  // 3. Lọc theo kiểu dáng, nhiên liệu, hộp số, số chỗ, xuất xứ
  if (bodyType) filter.bodyType = { $in: parseCsv(bodyType) };
  if (fuelType) filter.fuelTypes = { $in: parseCsv(fuelType) };
  if (transmission) filter.transmissions = { $in: parseCsv(transmission) };
  if (origin) filter.origin = { $in: parseCsv(origin) };
  if (condition) filter.condition = { $in: parseCsv(condition) };
  if (stockStatus) filter.stockStatus = { $in: parseCsv(stockStatus) };
  if (maxMileage !== undefined && maxMileage !== '' && !Number.isNaN(Number(maxMileage))) {
    filter.mileageKm = { $lte: Number(maxMileage) };
  }

  if (seats) {
    const seatNumbers = parseCsv(seats).map(Number).filter((n) => !Number.isNaN(n));
    if (seatNumbers.length > 0) {
      filter.seatsList = { $in: seatNumbers };
    }
  }

  // 4. Lọc theo khoảng giá (dùng $elemMatch để đảm bảo có ít nhất 1 phiên bản nằm trong tầm giá)
  const priceQuery = {};
  if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    priceQuery.$gte = Number(minPrice);
  }
  if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    priceQuery.$lte = Number(maxPrice);
  }
  if (Object.keys(priceQuery).length > 0) {
    filter.variants = { $elemMatch: { price: priceQuery } };
  }

  // 5. Tìm kiếm theo từ khóa (tìm trong tên xe, mô tả, điểm nổi bật VÀ tên hãng)
  if (q && q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim()), 'i'); // 'i' = không phân biệt hoa/thường
    const matchingBrands = await Brand.find({ name: regex }).select('_id');
    const brandIds = matchingBrands.map((b) => b._id);

    filter.$or = [
      { name: regex },
      { description: regex },
      { highlights: regex },
      ...(brandIds.length > 0 ? [{ brand: { $in: brandIds } }] : []),
    ];
  }

  // 6. Phân trang & Sắp xếp
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 9));
  const skip = (page - 1) * limit;
  const sortOrder = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

  // Chạy SONG SONG truy vấn lấy danh sách và đếm tổng số bản ghi cho nhanh
  const [vehicles, total] = await Promise.all([
    Vehicle.find(filter).populate('brand', 'name slug logo').sort(sortOrder).skip(skip).limit(limit),
    Vehicle.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      vehicles,
      total,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    },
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