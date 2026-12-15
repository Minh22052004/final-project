# Ma trận phân quyền hệ thống (RBAC Permission Matrix)

## Ký hiệu
- ✅ **Được phép:** vai trò có toàn quyền thực hiện chức năng.
- ❌ **Không được phép:** hệ thống chặn và trả về lỗi `401 Unauthorized` (chưa đăng nhập) hoặc `403 Forbidden` (không đủ quyền).
- 🔸 **Giới hạn theo dữ liệu của mình (Ownership):** chỉ thao tác được với bản ghi thuộc về chính tài khoản đó (kiểm tra lớp 2 tại controller để chống lỗ hổng IDOR).

## Bảng phân quyền chi tiết

| Module | Chức năng | Mã quyền trong code | Khách vãng lai | Khách hàng | Sales | Admin |
|---|---|---|:-:|:-:|:-:|:-:|
| **Xe** | Xem danh sách, chi tiết, tìm kiếm, lọc | *(Public)* | ✅ | ✅ | ✅ | ✅ |
| | So sánh xe | *(Public)* | ✅ | ✅ | ✅ | ✅ |
| | Thêm / sửa / xóa xe, upload ảnh | `vehicle:manage` | ❌ | ❌ | ❌ | ✅ |
| **Showroom** | Xem danh sách, bản đồ | *(Public)* | ✅ | ✅ | ✅ | ✅ |
| | Quản lý showroom, xe lái thử | `showroom:manage` | ❌ | ❌ | ❌ | ✅ |
| **Công cụ** | Tính giá lăn bánh, trả góp | *(Public)* | ✅ | ✅ | ✅ | ✅ |
| | Car finder quiz | *(Public)* | ✅ | ✅ | ✅ | ✅ |
| | Cấu hình bảng phí theo tỉnh | `fee:manage` | ❌ | ❌ | ❌ | ✅ |
| **AI** | Chat với AI tư vấn | *(Public + rate limit)* | ✅ | ✅ | ✅ | ✅ |
| | Xem AI tóm tắt khách hàng | `lead:read` | ❌ | ❌ | 🔸 | ✅ |
| **Tài khoản** | Đăng ký | *(Public)* | ✅ | ❌ | ❌ | ❌ |
| | Xem / sửa hồ sơ, đổi mật khẩu | `profile:manage` | ❌ | 🔸 | 🔸 | 🔸 |
| | Quản lý xe yêu thích | `wishlist:manage` | ❌ | 🔸 | ❌ | ❌ |
| **Lịch hẹn** | Đặt lịch lái thử | `appointment:create` | ❌ | ✅ | ❌ | ❌ |
| | Xem / hủy / đổi lịch hẹn | `appointment:read` | ❌ | 🔸 | ✅ | ✅ |
| | Check-in bằng mã QR | `appointment:checkin` | ❌ | ❌ | ✅ | ✅ |
| **Lead** | Gửi yêu cầu tư vấn | *(Public)* | ✅ | ✅ | ❌ | ❌ |
| | Xem lead, cập nhật trạng thái, ghi chú | `lead:read`, `lead:update` | ❌ | ❌ | 🔸 | ✅ |
| | Phân công lead cho Sales | `lead:assign` | ❌ | ❌ | ❌ | ✅ |
| **Quản trị** | Quản lý tin tức / khuyến mãi | `news:manage` | ❌ | ❌ | ❌ | ✅ |
| | Quản lý người dùng (xem, đổi role, khóa) | `user:manage` | ❌ | ❌ | ❌ | ✅ |
| | Xem dashboard thống kê | `dashboard:view` | ❌ | ❌ | ❌ | ✅ |

## Cơ chế cài đặt 2 lớp bảo vệ
1. **Lớp 1 – Kiểm tra vai trò (RBAC):** Middleware `protect` (xác thực JWT) kết hợp `checkPermission('<mã_quyền>')`, đối chiếu trực tiếp với bảng `PERMISSIONS` tại `server/src/config/permissions.js`.
2. **Lớp 2 – Kiểm tra quyền sở hữu (Ownership):** Với các ô ký hiệu 🔸, controller bắt buộc lọc truy vấn theo `req.user._id` (ví dụ `{ customer: req.user._id }` hoặc `{ assignedTo: req.user._id }`) để ngăn chặn lỗ hổng IDOR.