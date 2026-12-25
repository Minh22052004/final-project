import { z } from 'zod';

// Kiểm tra chuỗi có phải ObjectId 24 ký tự hex của MongoDB không
const objectIdRule = z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID không hợp lệ');

// ===== BRAND =====
export const createBrandSchema = z.object({
  name: z.string().trim().min(2, 'Tên hãng tối thiểu 2 ký tự').max(50, 'Tên hãng tối đa 50 ký tự'),
  logo: z.string().trim().optional().default(''),
  country: z.string().trim().max(50).optional().default(''),
  description: z.string().trim().max(500).optional().default(''),
  isActive: z.boolean().optional().default(true),
});

export const updateBrandSchema = createBrandSchema.partial();

// ===== VEHICLE =====
const variantSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên phiên bản'),
  price: z.number().min(0, 'Giá niêm yết không được âm'),
  seats: z.number().int().min(2).max(16),
  fuelType: z.enum(['gasoline', 'diesel', 'hybrid', 'electric']),
  transmission: z.enum(['automatic', 'manual', 'cvt', 'dct']),
  engine: z.string().trim().min(1, 'Vui lòng nhập thông tin động cơ'),
  horsepower: z.number().min(0),
  fuelConsumption: z.number().min(0).optional().default(0),
  groundClearance: z.number().min(0).optional().default(150),
  airbags: z.number().int().min(0).optional().default(2),
  hasAdas: z.boolean().optional().default(false),
});

const colorSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên màu'),
  hexCode: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Mã màu phải có dạng #RRGGBB (VD: #B91C1C)'),
  images: z.array(z.string().trim()).optional().default([]),
});

export const createVehicleSchema = z.object({
  name: z.string().trim().min(2, 'Tên mẫu xe tối thiểu 2 ký tự').max(100),
  brand: objectIdRule,
  modelYear: z.number().int().min(2000).max(2035).optional().default(2026),
  bodyType: z.enum(['sedan', 'suv', 'mpv', 'pickup', 'hatchback', 'coupe']),
  origin: z.enum(['ckd', 'cbu']).optional().default('ckd'),
    condition: z.enum(['used', 'new']).optional().default('used'),
  mileageKm: z.number().min(0, 'Số km không được âm').optional().default(0),
  registrationCity: z.string().trim().max(60).optional().default(''),
  stockStatus: z.enum(['available', 'deposited', 'sold']).optional().default('available'),
  description: z.string().trim().min(10, 'Mô tả xe tối thiểu 10 ký tự'),
  highlights: z.array(z.string().trim().min(1)).optional().default([]),
  thumbnail: z.string().trim().optional().default(''),
  images: z.array(z.string().trim()).optional().default([]),
  variants: z.array(variantSchema).min(1, 'Mẫu xe phải có ít nhất 1 phiên bản'),
  colors: z.array(colorSchema).optional().default([]),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

// .partial(): biến mọi trường thành không bắt buộc khi cập nhật (PATCH)
export const updateVehicleSchema = createVehicleSchema.partial();