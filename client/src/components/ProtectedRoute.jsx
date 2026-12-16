import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

// Bảo vệ các trang cần đăng nhập (và tùy chọn kiểm tra vai trò allowedRoles)
export function ProtectedRoute({ allowedRoles }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Đang khôi phục phiên sau F5 -> chờ 1 nhịp, KHÔNG vội đá về /login
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 text-slate-600">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  // Chưa đăng nhập -> chuyển sang /login và ghi nhớ trang khách định vào (state.from)
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Đã đăng nhập nhưng vai trò không nằm trong danh sách cho phép -> sang trang 403
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  // Hợp lệ -> hiển thị trang con
  return <Outlet />;
}

// Ngược lại: trang CHỈ dành cho khách chưa đăng nhập (Đăng nhập / Đăng ký)
// Nếu đã đăng nhập rồi thì đẩy về trang chủ
export function GuestRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}