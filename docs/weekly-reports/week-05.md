# Sprint Report – Sprint 05 (Tuần 05)

**Sinh viên:** Nguyễn Quang Minh – GCH221127
**Sprint Goal:** Hoàn thiện các tiện ích nâng cao trải nghiệm chọn xe (Wishlist, So sánh 2–4 xe tô sáng khác biệt), Hệ thống Showroom kèm bản đồ Leaflet ghim vị trí thật Auto 79 Cẩm Khê và chuyên mục Tin tức / Khuyến mãi.
**Tiến độ tổng:** ~42% (5/12 tuần) · **Release:** `v0.5.0`
**Demo online:** https://car-showroom-virid.vercel.app/
**Agile Board:** https://github.com/users/Minh22052004/projects/1/views/2

## 1. Kết quả Sprint

| Story | Mô tả | Story Points | Trạng thái | PR |
|---|---|:-:|---|---|
| US-14 | Xe yêu thích Wishlist (`wishlist:manage` – Ownership 🔸) & So sánh 2–4 xe tô sáng khác biệt | 5 | ✅ Done | #39 |
| US-15 | CRUD Hệ thống Showroom (`showroom:manage`) & Bản đồ Leaflet + chỉ đường Google Maps | 3 | ✅ Done | #40 |
| US-16 | CRUD Tin tức / Khuyến mãi (`news:manage`) & trang đọc bài viết công khai | 3 | ✅ Done | #41 |

- **Cam kết:** 11 điểm · **Hoàn thành:** 11 điểm (**100%**)
- **Velocity Sprint 05:** 11 điểm · **Velocity trung bình (Sprint 02–05):** 14.8 điểm/sprint

## 2. Demo (Sprint Review)
- So sánh xe: https://car-showroom-virid.vercel.app/compare
- Bản đồ Auto 79 Cẩm Khê: https://car-showroom-virid.vercel.app/showrooms
- Tin tức & Khuyến mãi: https://car-showroom-virid.vercel.app/news

### Hình ảnh minh họa
![So sánh 2 mẫu xe tại Auto 79](../screenshots/week-05-compare.png)
![Bản đồ Auto 79 Cẩm Khê bằng Leaflet](../screenshots/week-05-showroom-map.png)

## 3. Retrospective (Rút kinh nghiệm)
- **Keep (Giữ lại):**
  - Mọi module Admin (Brand, Vehicle, Showroom, News) đều dùng chung `checkPermission(...)` và `ImageUploader` (Cloudinary) giúp tốc độ phát triển tăng rõ rệt.
  - Dùng Leaflet thuần với icon SVG tùy biến và `z-0` giúp tránh hoàn toàn lỗi mất ảnh ghim trên Vite và lỗi bản đồ đè lên Header.
- **Problem (Vấn đề gặp phải):**
  - Còn 1 commit ghi nhắn chưa theo chuẩn Conventional Commits (`additional`) ở PR #39 → đã rút kinh nghiệm ngay ở PR #40.
- **Try (Thử cải thiện ở Sprint 06):**
  - Bắt đầu viết Unit Test tự động cho công thức tính giá lăn bánh/trả góp và tích hợp chạy test vào GitHub Actions CI, kèm đóng gói Docker (DevOps Chặng 2).

## 4. Kế hoạch Sprint 06 (Tuần 06)
- Cấu hình bảng phí lăn bánh theo tỉnh/thành (hỗ trợ cả **phí sang tên xe lướt 2%** và **xe mới 10–12%**)
- Công cụ Tính giá lăn bánh & Dự toán trả góp (bảng lịch trả nợ dư nợ giảm dần)
- Admin quản lý tài khoản người dùng (đổi vai trò, khóa/mở khóa)
- Unit Test tự động + Docker & Docker Compose (DevOps Chặng 2)