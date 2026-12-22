import api from './api.js';

// ===== BRANDS =====
export const getBrands = (includeInactive = false) =>
  api.get('/brands', { params: { includeInactive } }).then((res) => res.data.data.brands);

export const createBrand = (payload) =>
  api.post('/brands', payload).then((res) => res.data.data.brand);

export const updateBrand = (id, payload) =>
  api.patch(`/brands/${id}`, payload).then((res) => res.data.data.brand);

export const deleteBrand = (id) => api.delete(`/brands/${id}`).then((res) => res.data);

// ===== VEHICLES =====
export const getVehicles = (params = {}) =>
  api.get('/vehicles', { params }).then((res) => res.data.data.vehicles);

// Trả về đầy đủ { vehicles, total, pagination } cho trang danh sách xe có phân trang
export const getVehiclesPage = (params = {}) =>
  api.get('/vehicles', { params }).then((res) => res.data.data);

export const getVehicleDetail = (idOrSlug) =>
  api.get(`/vehicles/${idOrSlug}`).then((res) => res.data.data.vehicle);

export const createVehicle = (payload) =>
  api.post('/vehicles', payload).then((res) => res.data.data.vehicle);

export const updateVehicle = (id, payload) =>
  api.patch(`/vehicles/${id}`, payload).then((res) => res.data.data.vehicle);

export const deleteVehicle = (id) => api.delete(`/vehicles/${id}`).then((res) => res.data);

// ===== UPLOADS (CLOUDINARY) =====
// files: FileList hoặc mảng File lấy từ <input type="file">
export const uploadImages = (files, folder = 'vehicles') => {
  const formData = new FormData();
  Array.from(files).forEach((file) => {
    // Tên trường "images" PHẢI khớp với uploadMiddleware ở server
    formData.append('images', file);
  });

  // LƯU Ý: KHÔNG tự gán header Content-Type thủ công -> Axios tự gắn kèm boundary chuẩn
  return api
    .post('/uploads/images', formData, { params: { folder } })
    .then((res) => res.data.data.images); // Trả về [{ url, publicId }, ...]
};