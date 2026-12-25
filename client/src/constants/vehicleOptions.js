export const BODY_TYPES = [
  { value: 'sedan', label: 'Sedan' },
  { value: 'suv', label: 'SUV' },
  { value: 'mpv', label: 'MPV' },
  { value: 'pickup', label: 'Bán tải' },
  { value: 'hatchback', label: 'Hatchback' },
  { value: 'coupe', label: 'Coupe' },
];

export const FUEL_TYPES = [
  { value: 'gasoline', label: 'Xăng' },
  { value: 'diesel', label: 'Dầu' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'electric', label: 'Điện' },
];

export const TRANSMISSIONS = [
  { value: 'automatic', label: 'Số tự động (AT)' },
  { value: 'manual', label: 'Số sàn (MT)' },
  { value: 'cvt', label: 'Vô cấp (CVT)' },
  { value: 'dct', label: 'Ly hợp kép (DCT)' },
];

export const ORIGINS = [
  { value: 'ckd', label: 'Lắp ráp trong nước (CKD)' },
  { value: 'cbu', label: 'Nhập khẩu nguyên chiếc (CBU)' },
];

export const TRANSMISSION_SHORT_LABELS = {
  automatic: 'Tự động',
  manual: 'Số sàn',
  cvt: 'CVT',
  dct: 'DCT',
};

export const BODY_TYPE_CARDS = [
  { label: 'Sedan', value: 'sedan', description: 'Gọn gàng, tiết kiệm' },
  { label: 'SUV', value: 'suv', description: 'Gầm cao, đa dụng' },
  { label: 'MPV', value: 'mpv', description: '7 chỗ cho gia đình' },
  { label: 'Bán tải', value: 'pickup', description: 'Mạnh mẽ, chở hàng' },
  { label: 'Hatchback', value: 'hatchback', description: 'Nhỏ gọn đô thị' },
];

export const PRICE_RANGES = [
  { id: 'under-600', label: 'Dưới 600 triệu', min: '', max: '600000000' },
  { id: '600-800', label: '600 – 800 triệu', min: '600000000', max: '800000000' },
  { id: '800-1000', label: '800 triệu – 1 tỷ', min: '800000000', max: '1000000000' },
  { id: 'over-1000', label: 'Trên 1 tỷ', min: '1000000000', max: '' },
];

export const SEAT_OPTIONS = [5, 7, 8];

export const SORT_CHOICES = [
  { value: 'newest', label: 'Mới đăng nhất' },
  { value: 'price_asc', label: 'Giá: Thấp đến cao' },
  { value: 'price_desc', label: 'Giá: Cao đến thấp' },
  { value: 'mileage_asc', label: 'ODO: Chạy ít nhất' },
  { value: 'year_desc', label: 'Đời xe: Mới nhất' },
  { value: 'name_asc', label: 'Tên xe: A → Z' },
];

export const VEHICLE_CONDITIONS = [
  { value: 'used', label: 'Xe lướt / Đã qua sử dụng' },
  { value: 'new', label: 'Xe mới 100%' },
];

export const CONDITION_LABELS = {
  used: 'Xe lướt',
  new: 'Xe mới',
};

export const STOCK_STATUSES = [
  { value: 'available', label: 'Sẵn xe tại salon' },
  { value: 'deposited', label: 'Đã nhận cọc' },
  { value: 'sold', label: 'Đã bán' },
];

export const STOCK_STATUS_LABELS = {
  available: 'Sẵn xe',
  deposited: 'Đã nhận cọc',
  sold: 'Đã bán',
};

export const MILEAGE_RANGES = [
  { label: 'Dưới 20.000 km', max: '20000' },
  { label: 'Dưới 50.000 km', max: '50000' },
  { label: 'Dưới 100.000 km', max: '100000' },
];

// Biến mảng [{ value, label }] thành object { sedan: 'Sedan', suv: 'SUV', ... } để tra nhanh
const toLabelMap = (list) => Object.fromEntries(list.map((item) => [item.value, item.label]));

export const BODY_TYPE_LABELS = toLabelMap(BODY_TYPES);
export const FUEL_TYPE_LABELS = toLabelMap(FUEL_TYPES);
export const TRANSMISSION_LABELS = toLabelMap(TRANSMISSIONS);

// Định dạng số km đã đi: 18500 -> "18.500 km"
export const formatMileage = (km) => `${Number(km || 0).toLocaleString('vi-VN')} km`;