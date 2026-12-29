import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Schema = "bản mô tả" một người dùng gồm những trường nào, kiểu gì, quy tắc gì
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vui lòng nhập họ tên'],
      trim: true, // Tự cắt khoảng trắng thừa ở đầu/cuối
      maxlength: 50,
    },
    email: {
      type: String,
      required: [true, 'Vui lòng nhập email'],
      unique: true, // Không cho 2 người trùng email (MongoDB tạo index unique)
      lowercase: true, // Tự đổi thành chữ thường: "Minh@Gmail.com" -> "minh@gmail.com"
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Vui lòng nhập mật khẩu'],
      minlength: 8,
      select: false, // Mặc định KHÔNG lấy trường này ra khi truy vấn -> tránh lộ mật khẩu
    },
    phone: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ['customer', 'sales', 'admin'], // Chỉ chấp nhận 1 trong 3 giá trị
      default: 'customer', // Người tự đăng ký luôn là khách hàng
    },
    isActive: {
      type: Boolean,
      default: true, // Admin có thể khóa tài khoản bằng cách đổi thành false
    },
    tokenVersion: {
      type: Number,
      default: 0, // Tăng lên mỗi khi đăng xuất -> vô hiệu hóa mọi refresh token cũ
    },
    wishlist: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' }],
      default: [], // Danh sách _id các mẫu xe khách hàng đã lưu yêu thích
    },
  },
  {
    timestamps: true, // Tự thêm createdAt (ngày tạo) và updatedAt (ngày sửa)
    toJSON: {
      // Mỗi khi chuyển user thành JSON để trả về client: xóa các trường nhạy cảm
      transform: (doc, ret) => {
        delete ret.password;
        delete ret.tokenVersion;
        delete ret.__v;
        return ret;
      },
    },
  },
);

// MIDDLEWARE "pre save": tự chạy NGAY TRƯỚC khi lưu user vào database
userSchema.pre('save', async function () {
  // Nếu mật khẩu không bị thay đổi (ví dụ chỉ sửa tên) thì không băm lại
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10); // Sinh "muối" ngẫu nhiên, độ khó 10
  this.password = await bcrypt.hash(this.password, salt); // Thay mật khẩu thật bằng chuỗi băm
});

// METHOD: hàm gắn vào từng user, dùng khi đăng nhập để so sánh mật khẩu
userSchema.methods.comparePassword = function (candidatePassword) {
  // bcrypt băm mật khẩu vừa nhập rồi so với chuỗi băm đã lưu -> trả về true/false
  return bcrypt.compare(candidatePassword, this.password);
};

// Tạo Model từ Schema. MongoDB sẽ tự tạo collection tên "users" (số nhiều, chữ thường)
const User = mongoose.model('User', userSchema);

export default User;