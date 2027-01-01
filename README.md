# 🚗 AI-Powered Car Showroom Website
![CI Status](https://github.com/Minh22052004/final-project/actions/workflows/ci.yml/badge.svg)

Đồ án tốt nghiệp: Website showroom ô tô tích hợp AI chatbot gợi ý xe,
công cụ tính giá lăn bánh / trả góp và đặt lịch lái thử.

> Mô hình O2O (Online-to-Offline): khách tìm hiểu và được tư vấn trên website,
> sau đó đặt lịch đến showroom để lái thử và mua xe trực tiếp.

## 🌐 Demo trực tuyến
- **Website (Client – Vercel):** https://car-showroom-virid.vercel.app/
- **API Health Check (Server – Render):** https://car-showroom-api-bssv.onrender.com/api/health
- **Agile Board (GitHub Projects):** https://github.com/users/Minh22052004/projects/1/views/2


## 🛠️ Công nghệ
- **Frontend:** React (Vite), Tailwind CSS, React Router
- **Backend:** Node.js, Express.js, MongoDB (Mongoose)
- **AI:** Gemini API (Function Calling)
- **Khác:** JWT, Cloudinary, Nodemailer, Leaflet, Chart.js

## 📁 Cấu trúc thư mục
- `client/` – Giao diện người dùng (React)
- `server/` – API backend (Express)
- `docs/` – Tài liệu, sơ đồ, báo cáo tiến độ hàng tuần

## 📅 Tiến độ
| Tuần / Sprint | Nội dung | Trạng thái |
|---|---|---|
| Tuần 1 (Sprint 0) | Khởi tạo dự án, thiết kế, giao diện tĩnh | ✅ Hoàn thành (`v0.1.0`) |
| Tuần 2 (Sprint 02) | Xác thực JWT, phân quyền RBAC, Agile Board, Deploy | ✅ Hoàn thành (`v0.2.0`) |
| Tuần 3 (Sprint 03) | GitHub Actions CI, Cloudinary Upload, Admin CRUD Hãng & Xe | ✅ Hoàn thành (`v0.3.0`) |
| Tuần 4 (Sprint 04) | Danh mục xe, lọc đa tiêu chí đồng bộ URL, chi tiết xe, thử Gemini AI | ✅ Hoàn thành (`v0.4.0`) |
| Tuần 5 (Sprint 05) | Wishlist (RBAC), So sánh 2–4 xe, Showroom & Bản đồ Leaflet, Tin tức | ✅ Hoàn thành (`v0.5.0`) |
| Tuần 6 (Sprint 06) | Tính giá lăn bánh xe lướt/mới, trả góp, quản lý user, Unit Test + Docker | ⏳ Sắp tới |

## 👤 Tác giả
- Sinh viên: (Nguyễn Quang Minh) – (MSSV: GCH221127)
- Giảng viên hướng dẫn: (Thầy Nguyen Dinh Tran Long)

## 🔄 Phương pháp phát triển
Dự án áp dụng mô hình **Agile/Scrum** có điều chỉnh cho dự án cá nhân (Sprint 1 tuần, quản lý Product Backlog bằng GitHub Issues và bảng Kanban trên GitHub Projects).

## 🚀 Hướng dẫn chạy dự án

### Server
```bash
cd server
npm install
# Tạo file .env theo mẫu .env.example
npm run dev
```

### Client
```bash
cd client
npm install
npm run dev
```
Mở trình duyệt tại `http://localhost:5173`.

## 📚 Tài liệu
- [Thiết kế cơ sở dữ liệu](docs/database-design.md)
- [Ma trận phân quyền hệ thống (Permission Matrix)](docs/permission-matrix.md)
- [Ma trận trách nhiệm dự án (RACI Matrix)](docs/raci-matrix.md)
- [Báo cáo tiến độ hàng tuần](docs/weekly-reports/)