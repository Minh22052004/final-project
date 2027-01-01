// Nạp các thư viện cần dùng
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { notFound, errorHandler } from './middlewares/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import cookieParser from 'cookie-parser';
import userRoutes from './routes/userRoutes.js';
import brandRoutes from './routes/brandRoutes.js';
import vehicleRoutes from './routes/vehicleRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import showroomRoutes from './routes/showroomRoutes.js';
import newsRoutes from './routes/newsRoutes.js';

// Tạo ứng dụng Express (giống như dựng lên một nhà bếp)
const app = express();

// Tin tưởng reverse proxy của Render (cần để nhận biết HTTPS và dùng cho rate-limit sau này)
app.set('trust proxy', 1);

// ===== MIDDLEWARE =====
// 1. Cấu hình CORS: cho phép nhiều domain (cách nhau bởi dấu phẩy) và tự bỏ dấu "/" thừa ở cuối
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''));

app.use(
  cors({
    origin: (origin, callback) => {
      // Cho phép yêu cầu không có Origin (Thunder Client, Postman, health check của Render)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS không cho phép nguồn: ${origin}`));
    },
    credentials: true,
  }),
);
// 2. Đọc dữ liệu JSON mà client gửi lên (ví dụ form đăng ký)
app.use(express.json());
// 3. Đọc cookie trình duyệt gửi lên -> req.cookies
app.use(cookieParser());
// 4. In ra Terminal mỗi yêu cầu gửi tới, để dễ theo dõi và gỡ lỗi
app.use(morgan('dev'));

// ===== ROUTE: "món ăn" đầu tiên trong thực đơn =====
// Khi ai đó truy cập GET /api/health -> trả về tình trạng server
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    data: {
      // readyState = 1 nghĩa là đã kết nối database thành công
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    },
  });
});

// ===== API ROUTES =====
app.use('/api/auth', authRoutes); // Mọi đường dẫn trong authRoutes được nối thêm /api/auth phía trước
app.use('/api/users', userRoutes); // Mọi đường dẫn trong userRoutes được nối thêm /api/users phía trước
app.use('/api/brands', brandRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/wishlist', wishlistRoutes); // Mọi đường dẫn trong wishlistRoutes được nối thêm /api/wishlist phía trước
app.use('/api/showrooms', showroomRoutes); // Mọi đường dẫn trong showroomRoutes được nối thêm /api/showrooms phía trước
app.use('/api/news', newsRoutes); // Mọi đường dẫn trong newsRoutes được nối thêm /api/news phía trước
// ===== XỬ LÝ LỖI: luôn đặt ở CUỐI CÙNG =====
app.use(notFound);     // Không tìm thấy đường dẫn -> lỗi 404
app.use(errorHandler); // Bắt mọi lỗi và trả về JSON thống nhất

export default app;