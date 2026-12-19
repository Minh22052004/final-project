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

// Biến mảng [{ value, label }] thành object { sedan: 'Sedan', suv: 'SUV', ... } để tra nhanh
const toLabelMap = (list) => Object.fromEntries(list.map((item) => [item.value, item.label]));

export const BODY_TYPE_LABELS = toLabelMap(BODY_TYPES);
export const FUEL_TYPE_LABELS = toLabelMap(FUEL_TYPES);
export const TRANSMISSION_LABELS = toLabelMap(TRANSMISSIONS);