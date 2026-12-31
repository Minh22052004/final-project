import { z } from 'zod';

export const createShowroomSchema = z.object({
  name: z.string().trim().min(2, 'Tên showroom tối thiểu 2 ký tự').max(100),
  address: z.string().trim().min(5, 'Vui lòng nhập địa chỉ cụ thể'),
  city: z.string().trim().min(2, 'Vui lòng nhập tỉnh/thành phố'),
  phone: z.string().trim().min(8, 'Số điện thoại không hợp lệ').max(20),
  email: z.string().trim().optional().default(''),
  openingHours: z.string().trim().optional().default('08:00 - 18:00 (Thứ 2 – Chủ nhật)'),
  location: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  image: z.string().trim().optional().default(''),
  description: z.string().trim().max(500).optional().default(''),
  isActive: z.boolean().optional().default(true),
});

export const updateShowroomSchema = createShowroomSchema.partial();