// MA TRẬN PHÂN QUYỀN TẬP TRUNG (Single Source of Truth)
// Khớp 1:1 với tài liệu docs/permission-matrix.md
// Các chức năng Public (Khách vãng lai cũng dùng được) không cần khai báo ở đây.

export const PERMISSIONS = {
  // ===== Quyền chỉ dành cho Admin =====
  'vehicle:manage': ['admin'],
  'showroom:manage': ['admin'],
  'news:manage': ['admin'],
  'fee:manage': ['admin'],
  'user:manage': ['admin'],
  'dashboard:view': ['admin'],
  'lead:assign': ['admin'],

  // ===== Quyền dùng chung hoặc theo từng vai trò =====
  'profile:manage': ['customer', 'sales', 'admin'], // 🔸 Chỉ hồ sơ của chính mình
  'wishlist:manage': ['customer'],                  // 🔸 Chỉ wishlist của chính mình
  'appointment:create': ['customer'],
  'appointment:read': ['customer', 'sales', 'admin'], // customer: 🔸 chỉ xem lịch của mình
  'appointment:checkin': ['sales', 'admin'],
  'lead:read': ['sales', 'admin'],                  // sales: 🔸 chỉ xem lead được giao
  'lead:update': ['sales', 'admin'],                // sales: 🔸 chỉ cập nhật lead được giao
};