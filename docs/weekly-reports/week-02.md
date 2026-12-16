# Sprint Report – Sprint 02 (Tuần 02)

**Sinh viên:** Nguyễn Quang Minh – GCH221127
**Sprint Goal:** Hoàn thiện xác thực JWT (access + refresh token), phân quyền RBAC theo Permission Matrix, thiết lập quy trình Agile trên GitHub và triển khai hệ thống lên Vercel + Render.
**Tiến độ tổng:** ~17% (2/12 tuần) · **Release:** `v0.2.0`
**Demo online:** https://car-showroom-virid.vercel.app/
**Agile Board:** https://github.com/users/Minh22052004/projects/1/views/2

## 1. Kết quả Sprint

| Story | Mô tả | Story Points | Trạng thái | PR |
|---|---|:-:|---|---|
| US-01 | Đăng ký và đăng nhập bằng JWT + bcrypt + Zod | 5 | ✅ Done | #5 |
| US-02 | Refresh token (httpOnly cookie), đăng xuất & `/me` | 3 | ✅ Done | #6 |
| US-03 | Phân quyền RBAC tập trung theo Permission Matrix + RACI | 3 | ✅ Done | #6, #7 |
| US-04 | Giao diện Đăng nhập, Đăng ký, Hồ sơ, Axios auto-refresh, ProtectedRoute | 5 | ✅ Done | #13 |
| US-05 | Triển khai server (Render) và client (Vercel) | 3 | ✅ Done | #14, #15 |

- **Cam kết:** 19 điểm · **Hoàn thành:** 19 điểm (**100%**)
- **Velocity Sprint 02:** 19 điểm

## 2. Demo (Sprint Review)
- Link website chạy thật: https://car-showroom-virid.vercel.app/
- Link API health check: https://car-showroom-api-bssv.onrender.com/api/health

### Hình ảnh minh họa
![Trang đăng nhập](../screenshots/week-02-login.png)
![Phân quyền Admin RBAC](../screenshots/week-02-admin-rbac.png)

## 3. Retrospective (Rút kinh nghiệm)
- **Keep (Giữ lại):**
  - Chia nhỏ từng tính năng thành PR riêng với quy chuẩn commit rõ ràng.
  - Quản lý phân quyền tập trung tại `server/src/config/permissions.js` khớp 1:1 với `docs/permission-matrix.md`.
- **Problem (Vấn đề gặp phải):**
  - Đặt nhầm `PULL_REQUEST_TEMPLATE.md` vào trong thư mục `ISSUE_TEMPLATE/` nên ban đầu GitHub chưa tự điền mẫu PR → đã di chuyển lại bằng `git mv`.
  - Chênh lệch tên miền giữa Vercel và Render khi deploy cần điều chỉnh `sameSite: 'none'` và `vercel.json` để không bị lỗi 404 khi F5.
- **Try (Thử cải thiện ở Sprint 03):**
  - Luôn kéo thẻ trên GitHub Project sang `In Progress` trước khi tạo nhánh và kiểm tra lại cấu trúc file trước khi commit.

## 4. Kế hoạch Sprint 03 (Tuần 03)
- Model `Brand` và `Vehicle` (nhúng `variants` và `colors`, thông số chuẩn hóa dạng số)
- Tích hợp Cloudinary + Multer để upload nhiều ảnh xe
- Admin CRUD hãng xe và mẫu xe (bảo vệ bằng `checkPermission('vehicle:manage')`)
- Script seed 10 mẫu xe đầu tiên