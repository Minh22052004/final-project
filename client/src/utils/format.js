// Đổi số tiền (VND) thành chữ dễ đọc: 458000000 -> "458 triệu", 1250000000 -> "1,25 tỷ"
export const formatPrice = (vnd) => {
  if (vnd >= 1_000_000_000) {
    const ty = vnd / 1_000_000_000;
    return `${ty.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} tỷ`;
  }
  const trieu = Math.round(vnd / 1_000_000);
  return `${trieu.toLocaleString('vi-VN')} triệu`;
};

// Định dạng đầy đủ VND: 829000000 -> "829.000.000 ₫"
export const formatVND = (vnd) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(vnd || 0);

// Định dạng số km đã đi: 18500 -> "18.500 km"
export const formatMileage = (km) => `${Number(km || 0).toLocaleString('vi-VN')} km`;