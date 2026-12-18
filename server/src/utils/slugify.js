// Chuyển chuỗi tiếng Việt thành slug chuẩn URL: "Bán tải Ford Ranger" -> "ban-tai-ford-ranger"
export const slugify = (text = '') =>
  text
    .toString()
    .normalize('NFD')                  // Tách dấu tiếng Việt ra khỏi chữ cái (ê -> e + ^)
    .replace(/[\u0300-\u036f]/g, '')   // Xóa toàn bộ dấu vừa tách
    .replace(/[đĐ]/g, 'd')             // Chữ đ/Đ không bị tách bởi NFD nên đổi riêng
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')       // Mọi ký tự không phải chữ/số -> dấu gạch ngang "-"
    .replace(/^-+|-+$/g, '');          // Bỏ dấu "-" thừa ở đầu và cuối