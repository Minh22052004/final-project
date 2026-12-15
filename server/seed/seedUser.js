import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../src/models/User.js';

// Danh sách tài khoản cần tạo sẵn. Email + mật khẩu lấy từ .env (KHÔNG viết thẳng vào code)
const accounts = [
  {
    name: 'Quản trị viên',
    email: process.env.SEED_ADMIN_EMAIL,
    password: process.env.SEED_ADMIN_PASSWORD,
    role: 'admin',
  },
  {
    name: 'Nhân viên Sales',
    email: process.env.SEED_SALES_EMAIL,
    password: process.env.SEED_SALES_PASSWORD,
    role: 'sales',
  },
];

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    for (const account of accounts) {
      if (!account.email || !account.password) {
        console.warn(`⚠️  Thiếu email/mật khẩu cho tài khoản ${account.role} trong .env, bỏ qua`);
        continue;
      }

      // Đã có thì bỏ qua -> chạy script nhiều lần cũng không bị tạo trùng
      const existing = await User.findOne({ email: account.email.toLowerCase() });
      if (existing) {
        console.log(`⏭️  ${account.email} đã tồn tại, bỏ qua`);
        continue;
      }

      // Dùng create() để pre('save') tự băm mật khẩu
      await User.create(account);
      console.log(`✅ Đã tạo ${account.role}: ${account.email}`);
    }
  } catch (error) {
    console.error('❌ Seed thất bại:', error.message);
    process.exitCode = 1; // Báo cho hệ điều hành biết script kết thúc có lỗi
  } finally {
    await mongoose.disconnect(); // Luôn ngắt kết nối để script kết thúc
  }
};

seedUsers();