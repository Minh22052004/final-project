# Thiết kế cơ sở dữ liệu (MongoDB) – bản v1

> Bản thiết kế sơ bộ tuần 1, sẽ được chi tiết hóa khi cài đặt từng tính năng.

## 1. Danh sách collection

| Collection | Mô tả | Trường chính |
|---|---|---|
| `users` | Người dùng (cả 3 vai trò) | name, email (unique), passwordHash, phone, role (`customer`/`sales`/`admin`), isActive, wishlist[] → vehicles |
| `brands` | Hãng xe | name, slug, logo |
| `vehicles` | Mẫu xe | name, slug, brand → brands, bodyType, description, images[], **variants[]** (name, price, engine, fuelType, transmission, seats, fuelConsumption, horsepower, groundClearance), **colors[]** (name, hexCode, images[]), isFeatured |
| `showrooms` | Chi nhánh showroom | name, address, phone, location (lat, lng), openingHours |
| `testdrivevehicles` | Xe lái thử tại từng showroom | showroom → showrooms, vehicle → vehicles, variantName, isAvailable |
| `appointments` | Lịch hẹn lái thử | customer → users (hoặc tên + SĐT nếu khách chưa đăng nhập), showroom → showrooms, testDriveVehicle → testdrivevehicles, date, timeSlot, status (`pending`/`confirmed`/`checked_in`/`completed`/`cancelled`), checkInCode |
| `leads` | Khách hàng tiềm năng | name, phone, email, source (`form`/`appointment`/`chatbot`), interestedVehicles[], status, assignedTo → users (sales), notes[], aiSummary, priority (`hot`/`warm`/`cold`) |
| `chatsessions` | Phiên chat với AI | user → users (có thể rỗng), messages[] (role, content, createdAt), recommendedVehicles[] |
| `feeconfigs` | Phí lăn bánh theo tỉnh/thành | province, registrationFeeRate, plateFee, inspectionFee, roadFee, insuranceFee |
| `news` | Tin tức / khuyến mãi | title, slug, content, thumbnail, type (`news`/`promotion`), startDate, endDate, isPublished |

## 2. Ràng buộc quan trọng

- `users.email`: unique, không cho đăng ký trùng email.
- `appointments`: unique compound index `(testDriveVehicle, date, timeSlot)` để **chống trùng lịch** khi hai người đặt cùng một khung giờ.
- Mọi collection có `createdAt`, `updatedAt` (option `timestamps: true` của Mongoose).

## 3. Nhúng (embed) hay tham chiếu (reference)?

- **Nhúng:** `variants` và `colors` nằm trong `vehicles`, vì chúng luôn được đọc cùng chiếc xe và không tồn tại độc lập.
- **Tham chiếu:** `appointments`, `leads`, `chatsessions` tách thành collection riêng và lưu ID liên kết, vì chúng có vòng đời riêng, số lượng tăng liên tục và cần truy vấn độc lập (lọc theo trạng thái, theo sales…).

## 4. Sơ đồ quan hệ

```mermaid
erDiagram
    BRAND ||--o{ VEHICLE : has
    VEHICLE ||--o{ TEST_DRIVE_VEHICLE : "available as"
    SHOWROOM ||--o{ TEST_DRIVE_VEHICLE : holds
    TEST_DRIVE_VEHICLE ||--o{ APPOINTMENT : "booked in"
    SHOWROOM ||--o{ APPOINTMENT : hosts
    USER ||--o{ APPOINTMENT : books
    USER ||--o{ LEAD : "assigned to (sales)"
    USER ||--o{ CHAT_SESSION : opens
    CHAT_SESSION ||--o| LEAD : generates
```