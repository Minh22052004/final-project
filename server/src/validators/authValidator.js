import { z } from 'zod';

// Quy tắc mật khẩu: 8-64 ký tự, có ít nhất 1 chữ cái và 1 chữ số
const passwordRule = z
  .string()
  .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
  .max(64, 'Mật khẩu tối đa 64 ký tự')
  .regex(/[A-Za-z]/, 'Mật khẩu phải chứa ít nhất 1 chữ cái')
  .regex(/\d/, 'Mật khẩu phải chứa ít nhất 1 chữ số');

// Quy tắc SĐT không bắt buộc: cho phép bỏ trống "" hoặc đúng định dạng VN
const optionalPhoneRule = z
  .string()
  .trim()
  .refine((val) => val === '' || /^(0|\+84)\d{9}$/.test(val), {
    message: 'Số điện thoại không hợp lệ (VD: 0912345678)',
  })
  .optional();

// Dữ liệu hợp lệ khi ĐĂNG KÝ
export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Họ tên phải có ít nhất 2 ký tự')
    .max(50, 'Họ tên tối đa 50 ký tự'),
  email: z.string().trim().toLowerCase().email('Email không hợp lệ'),
  password: passwordRule,
  phone: optionalPhoneRule,
});

// Dữ liệu hợp lệ khi ĐĂNG NHẬP
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

// Dữ liệu hợp lệ khi CẬP NHẬT HỒ SƠ
export const updateMeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Họ tên phải có ít nhất 2 ký tự')
    .max(50, 'Họ tên tối đa 50 ký tự'),
  phone: optionalPhoneRule,
});

// Dữ liệu hợp lệ khi ĐỔI MẬT KHẨU
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
  newPassword: passwordRule,
});