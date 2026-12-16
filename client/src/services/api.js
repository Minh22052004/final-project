import axios from 'axios';

// Lưu accessToken trong biến RAM (KHÔNG lưu localStorage để chống XSS)
let accessToken = null;
// Hàm thông báo về AuthContext khi phiên đăng nhập hết hẳn (refresh cũng thất bại)
let onAuthFailure = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

export const getAccessToken = () => accessToken;

export const setAuthFailureHandler = (handler) => {
  onAuthFailure = handler;
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true, // Bắt buộc: cho phép gửi/nhận cookie httpOnly refreshToken
});

// ===== 1. REQUEST INTERCEPTOR: tự động gắn Bearer token trước khi gửi =====
api.interceptors.request.use((config) => {
  if (accessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// ===== 2. RESPONSE INTERCEPTOR: gặp 401 -> âm thầm gọi /refresh rồi gửi lại =====
let refreshPromise = null; // Gộp nhiều request 401 cùng lúc để chỉ gọi /refresh 1 lần

api.interceptors.response.use(
  (response) => response, // Thành công -> trả nguyên vẹn
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || '';

    // Không tự refresh nếu chính các route auth này trả 401 (tránh vòng lặp vô hạn)
    const isAuthRoute =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/logout');

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthRoute) {
      originalRequest._retry = true; // Đánh dấu đã thử lại 1 lần

      try {
        if (!refreshPromise) {
          refreshPromise = api
            .post('/auth/refresh')
            .then((res) => {
              const newToken = res.data.data.accessToken;
              setAccessToken(newToken);
              return newToken;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const newToken = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest); // Gửi lại đúng yêu cầu bị lỗi ban đầu
      } catch (refreshError) {
        // Refresh cũng thất bại -> xóa phiên đăng nhập
        setAccessToken(null);
        onAuthFailure?.();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default api;