import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

// Sub-schema 1: Từng phiên bản của mẫu xe (VD: 2.0L Deluxe, 2.0L Luxury)
const variantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vui lòng nhập tên phiên bản'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Vui lòng nhập giá niêm yết'],
      min: [0, 'Giá không được âm'],
    },
    seats: {
      type: Number,
      required: [true, 'Vui lòng nhập số chỗ ngồi'],
      min: 2,
      max: 16,
    },
    fuelType: {
      type: String,
      enum: ['gasoline', 'diesel', 'hybrid', 'electric'], // xăng | dầu | hybrid | điện
      required: true,
    },
    transmission: {
      type: String,
      enum: ['automatic', 'manual', 'cvt', 'dct'], // tự động | số sàn | vô cấp | ly hợp kép
      required: true,
    },
    engine: {
      type: String,
      required: true,
      trim: true,
    },
    horsepower: {
      type: Number,
      required: true,
      min: 0,
    },
    // Mức tiêu hao nhiên liệu (L/100km). Xe điện để 0
    fuelConsumption: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Khoảng sáng gầm (mm) - rất hữu ích khi AI gợi ý xe đi tỉnh / đường xấu
    groundClearance: {
      type: Number,
      default: 150,
      min: 0,
    },
    airbags: {
      type: Number,
      default: 2,
      min: 0,
    },
    // Có gói an toàn chủ động (ADAS: phanh tự động, giữ làn, ga tự động thích ứng) không
    hasAdas: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true },
);

// Sub-schema 2: Từng màu sắc của mẫu xe
const colorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    hexCode: {
      type: String,
      required: true,
      trim: true, // VD: "#B91C1C"
    },
    images: {
      type: [String],
      default: [],
    },
  },
  { _id: true },
);

// Schema chính: Mẫu xe
const vehicleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vui lòng nhập tên mẫu xe'],
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand', // Tham chiếu tới collection "brands"
      required: [true, 'Vui lòng chọn hãng xe'],
    },
    modelYear: {
      type: Number,
      default: 2026,
    },
    bodyType: {
      type: String,
      enum: ['sedan', 'suv', 'mpv', 'pickup', 'hatchback', 'coupe'],
      required: [true, 'Vui lòng chọn kiểu dáng'],
    },
    origin: {
      type: String,
      enum: ['ckd', 'cbu'], // ckd: lắp ráp trong nước | cbu: nhập khẩu nguyên chiếc
      default: 'ckd',
    },
        condition: {
      type: String,
      enum: ['used', 'new'], // used: xe lướt / đã qua sử dụng | new: xe mới
      default: 'used',
    },
    mileageKm: {
      type: Number,
      default: 0, // Số km đã đi (ODO)
      min: [0, 'Số km không được âm'],
    },
    registrationCity: {
      type: String,
      trim: true,
      default: '', // VD: 'Hà Nội', 'TP.HCM', 'Biển tỉnh'
    },
    stockStatus: {
      type: String,
      enum: ['available', 'deposited', 'sold'], // sẵn xe | đã nhận cọc | đã bán
      default: 'available',
    },
    description: {
      type: String,
      required: [true, 'Vui lòng nhập mô tả xe'],
      trim: true,
    },
    highlights: {
      type: [String],
      default: [],
    },
    thumbnail: {
      type: String,
      default: '',
    },
    images: {
      type: [String],
      default: [],
    },
    variants: {
      type: [variantSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Mẫu xe phải có ít nhất 1 phiên bản',
      },
    },
    colors: {
      type: [colorSchema],
      default: [],
    },

    // ===== Các trường tổng hợp TỰ ĐỘNG TÍNH từ variants để lọc/sắp xếp nhanh =====
    minPrice: { type: Number, default: 0, index: true },
    maxPrice: { type: Number, default: 0 },
    seatsList: { type: [Number], default: [] },
    fuelTypes: { type: [String], default: [] },
    transmissions: { type: [String], default: [] },

    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true, // Ẩn xe ngừng kinh doanh thay vì xóa hẳn (giữ toàn vẹn lịch hẹn cũ)
    },
  },
  {
    timestamps: true,
  },
);

// Tự sinh slug + tự tính các trường tổng hợp từ mảng variants
vehicleSchema.pre('validate', async function () {
    if (this.name && (!this.slug || this.isModified('name'))) {
    const baseSlug = slugify(this.name);
    const exists = await this.constructor.exists({ slug: baseSlug, _id: { $ne: this._id } });
    // Nếu đã có xe cùng tên (VD 2 chiếc Mazda CX-5) -> tự gắn thêm năm + mã ngắn
    this.slug = exists
      ? `${baseSlug}-${this.modelYear}-${Date.now().toString(36).slice(-4)}`
      : baseSlug;
  }

  if (this.variants?.length > 0) {
    const prices = this.variants.map((v) => v.price);
    this.minPrice = Math.min(...prices);
    this.maxPrice = Math.max(...prices);
    // new Set(...) giúp loại bỏ giá trị trùng lặp
    this.seatsList = [...new Set(this.variants.map((v) => v.seats))];
    this.fuelTypes = [...new Set(this.variants.map((v) => v.fuelType))];
    this.transmissions = [...new Set(this.variants.map((v) => v.transmission))];
  }
});

// Index tìm kiếm toàn văn (full-text search) cho thanh tìm kiếm ở Tuần 4
vehicleSchema.index({ name: 'text', description: 'text', highlights: 'text' });
// Compound index tăng tốc bộ lọc phổ biến
vehicleSchema.index({ brand: 1, bodyType: 1, minPrice: 1 });

const Vehicle = mongoose.model('Vehicle', vehicleSchema);

export default Vehicle;