# Báo cáo tiến độ – Tuần 01

**Sinh viên:** (Họ tên: Nguyễn Quang Minh) – (MSSV: GCH221127)
**Đề tài:** AI-Powered Car Showroom Website with Vehicle Recommendation Chatbot, On-road Cost Estimator and Test-Drive Appointment Booking
**Thời gian:** (ngày bắt đầu) – (ngày kết thúc)
**Tiến độ tổng:** ~8% (1/12 tuần) · **Release:** v0.1.0
**Repository:** https://github.com/Minh22052004/final-project

## 1. Công việc đã hoàn thành

### Kỹ thuật
- [x] Khởi tạo repository, cấu hình `.gitignore`, quy trình làm việc theo nhánh + Pull Request
- [x] Backend: Node.js + Express, middleware (CORS, JSON, logging), xử lý lỗi tập trung (#1)
- [x] Kết nối MongoDB Atlas, endpoint `GET /api/health` kiểm tra trạng thái server và database (#1)
- [x] Frontend: React + Vite + Tailwind CSS + React Router, proxy gọi API (#2)
- [x] Layout chung (Header responsive có menu điện thoại, Footer), trang chủ dùng dữ liệu mẫu (#3)

### Tài liệu
- [x] Sơ đồ Use Case tổng quát và theo từng tác nhân
- [x] Thiết kế cơ sở dữ liệu v1 (10 collection, sơ đồ quan hệ)
- [x] Wireframe 4 trang: Danh sách xe, Chi tiết xe, Đặt lịch lái thử, Khung chat AI

## 2. Công việc chưa hoàn thành & lý do
- Không có.

## 3. Hình ảnh minh họa

### Trang chủ
![Trang chủ - máy tính](../screenshots/week-01-homepage.png)
![Trang chủ - điện thoại](../screenshots/week-01-homepage-mobile.png)

### Sơ đồ Use Case
![Use Case](../diagrams/use-case.png)

### Wireframe
![Danh sách xe](../wireframes/02-vehicles.png)
![Chi tiết xe](../wireframes/03-vehicle-detail.png)
![Đặt lịch lái thử](../wireframes/04-test-drive.png)
![Khung chat AI](../wireframes/05-ai-chatbot.png)

## 4. Khó khăn & cách giải quyết
- **Lỗi `bad auth` khi kết nối MongoDB Atlas:** do sai mật khẩu database user → đặt lại mật khẩu trong mục Database Access.
- **Lỗi IP chưa được cho phép (IP whitelist):** do IP mạng nhà thay đổi → cấu hình lại Network Access trên Atlas.

## 5. Kế hoạch tuần 2
- Đăng ký / đăng nhập (JWT access token + refresh token trong httpOnly cookie, mã hóa mật khẩu bằng bcrypt)
- Phân quyền RBAC 3 vai trò: Customer, Sales, Admin
- Trang đăng nhập, đăng ký, hồ sơ cá nhân
- Deploy client lên Vercel, server lên Render

## 6. Câu hỏi cho giảng viên
- (Nếu có, ví dụ: repo nên để Public hay Private?)