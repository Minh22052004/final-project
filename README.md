# 🚗 AI-Powered Car Showroom Website

Đồ án tốt nghiệp: Website showroom ô tô tích hợp AI chatbot gợi ý xe,
công cụ tính giá lăn bánh / trả góp và đặt lịch lái thử.

> Mô hình O2O (Online-to-Offline): khách tìm hiểu và được tư vấn trên website,
> sau đó đặt lịch đến showroom để lái thử và mua xe trực tiếp.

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
| Tuần | Nội dung | Trạng thái |
|---|---|---|
| 1 | Khởi tạo dự án, thiết kế, giao diện tĩnh | ✅ Hoàn thành |
| 2 | Xác thực, phân quyền, deploy | ⏳ Sắp tới |

## 👤 Tác giả
- Sinh viên: (Nguyễn Quang Minh) – (MSSV: GCH221127)
- Giảng viên hướng dẫn: (Tên thầy/cô)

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