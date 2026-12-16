import { createContext, useContext, useEffect, useState } from 'react';
import api, { setAccessToken, setAuthFailureHandler } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // isLoading = true trong lúc mới mở trang để kiểm tra xem cookie refreshToken còn hạn không
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Đăng ký hàm xử lý khi interceptor refresh thất bại -> xóa user khỏi giao diện
    setAuthFailureHandler(() => setUser(null));

    // Khi vừa mở web hoặc bấm F5 -> thử khôi phục phiên đăng nhập bằng cookie httpOnly
    const restoreSession = async () => {
      try {
        const res = await api.post('/auth/refresh');
        setAccessToken(res.data.data.accessToken);
        setUser(res.data.data.user);
      } catch {
        // Chưa đăng nhập hoặc cookie hết hạn -> bình thường, để user = null
        setAccessToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    setAccessToken(res.data.data.accessToken);
    setUser(res.data.data.user);
    return res.data.data.user;
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    setAccessToken(res.data.data.accessToken);
    setUser(res.data.data.user);
    return res.data.data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      // Dù server có lỗi mạng thì phía client vẫn phải xóa token và đăng xuất
      setAccessToken(null);
      setUser(null);
    }
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom Hook: giúp các component khác lấy thông tin đăng nhập chỉ bằng 1 dòng `const { user } = useAuth()`
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth phải được dùng bên trong AuthProvider');
  }
  return context;
}