# Sprint Report – Sprint 03 (Tuần 03)

**Sinh viên:** Nguyễn Quang Minh – GCH221127
**Sprint Goal:** Thiết lập GitHub Actions CI tự động kiểm tra mọi Pull Request, xây dựng hệ thống quản lý Hãng xe & Mẫu xe kèm upload ảnh Cloudinary cho Admin và nạp 10 mẫu xe chuẩn hóa đầu tiên.
**Tiến độ tổng:** ~25% (3/12 tuần) · **Release:** `v0.3.0`
**Demo online:** https://car-showroom-virid.vercel.app/
**Agile Board:** https://github.com/users/Minh22052004/projects/1/views/2

## 1. Kết quả Sprint

| Story | Mô tả | Story Points | Trạng thái | PR |
|---|---|:-:|---|---|
| US-06 | Thiết lập GitHub Actions CI (Client Lint/Build + Server Syntax Check) | 2 | ✅ Done | #20 |
| US-07 | Tích hợp Cloudinary + Multer và API CRUD Brand/Vehicle (RBAC `vehicle:manage`) | 5 | ✅ Done | #22 |
| US-08 | Giao diện Admin Sidebar, CRUD Hãng xe & Mẫu xe (nhiều phiên bản, màu sắc, upload ảnh) | 5 | ✅ Done | #23 |
| US-09 | Thiết kế Model Brand/Vehicle (chuẩn hóa thông số số, tự tính `minPrice`) & Seed 10 xe | 2 | ✅ Done | #21, #22 |

- **Cam kết:** 14 điểm · **Hoàn thành:** 14 điểm (**100%**)
- **Velocity Sprint 03:** 14 điểm · **Velocity trung bình (Sprint 02–03):** 16.5 điểm/sprint

## 2. Demo (Sprint Review)
- Link website chạy thật: https://car-showroom-virid.vercel.app/
- API danh sách xe online: https://car-showroom-api-bssv.onrender.com/api/vehicles
- GitHub Actions CI: https://github.com/Minh22052004/final-project/actions

### Hình ảnh minh họa
![Admin quản lý mẫu xe](../screenshots/week-03-admin-vehicles.png)
![Form thêm/sửa xe tích hợp Cloudinary](../screenshots/week-03-vehicle-form.png)

## 3. Retrospective (Rút kinh nghiệm)
- **Keep (Giữ lại):**
  - GitHub Actions CI tự động chạy 2 job song song (~20 giây) giúp phát hiện sớm lỗi build/cú pháp trước khi merge.
  - Chuẩn hóa toàn bộ thông số xe dạng số (`price`, `seats`, `horsepower`, `fuelConsumption`, `groundClearance`) và tự tính `minPrice`/`maxPrice` trong hook `pre('validate')` để sẵn sàng cho bộ lọc và AI gợi ý.
- **Problem (Vấn đề gặp phải):**
  - Sót 3 file model chưa `git add` khi tạo PR #21 → phát hiện qua `git status` và bổ sung ngay ở PR #22.
  - Lỗi gõ nhầm `<Route>` thay vì `<Routes>` trong `App.jsx` gây màn hình trắng → xử lý nhanh nhờ kiểm tra cấu trúc router và `oxlint`.
- **Try (Thử cải thiện ở Sprint 04):**
  - Luôn kiểm tra `git status` và mở F12 Console khi chạy thử trước mỗi lần đẩy code.

## 4. Kế hoạch Sprint 04 (Tuần 04)
- API `GET /api/vehicles` hỗ trợ tìm kiếm toàn văn (full-text search), lọc đa tiêu chí (hãng, khoảng giá, kiểu dáng, số chỗ, nhiên liệu, hộp số), sắp xếp và phân trang
- Trang Danh sách xe cho khách hàng đồng bộ bộ lọc lên URL + chuyển Trang chủ sang dùng dữ liệu thật từ MongoDB
- Trang Chi tiết xe: chọn màu đổi ảnh, chọn phiên bản đổi giá, bảng thông số kỹ thuật
- Script thử nghiệm **Gemini API Function Calling** sớm (spike script)