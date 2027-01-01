import { Routes, Route } from 'react-router';
import MainLayout from './components/layout/MainLayout.jsx';
import { ProtectedRoute, GuestRoute } from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import ForbiddenPage from './pages/ForbiddenPage.jsx';
import ComingSoonPage from './pages/ComingSoonPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';
import AdminBrandsPage from './pages/admin/AdminBrandsPage.jsx';
import AdminVehiclesPage from './pages/admin/AdminVehiclesPage.jsx';
import AdminVehicleFormPage from './pages/admin/AdminVehicleFormPage.jsx';
import VehiclesPage from './pages/VehiclesPage.jsx';
import VehicleDetailPage from './pages/VehicleDetailPage.jsx';
import ComparePage from './pages/ComparePage.jsx';
import WishlistPage from './pages/WishlistPage.jsx';
import ShowroomsPage from './pages/ShowroomsPage.jsx';
import AdminShowroomsPage from './pages/admin/AdminShowroomsPage.jsx';
import NewsPage from './pages/NewsPage.jsx';
import NewsDetailPage from './pages/NewsDetailPage.jsx';
import AdminNewsPage from './pages/admin/AdminNewsPage.jsx';

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        {/* ===== Trang công khai (Public) ===== */}
        <Route index element={<HomePage />} />
        <Route path="vehicles" element={<VehiclesPage />} />
        <Route path="vehicles/:slug" element={<VehicleDetailPage />} />
        <Route path="test-drive" element={<ComingSoonPage title="Đặt lịch lái thử" />} />
        <Route path="compare" element={<ComparePage />} />
        <Route path="calculator" element={<ComingSoonPage title="Tính giá lăn bánh" />} />
        <Route path="showrooms" element={<ShowroomsPage />} />
        <Route path="forbidden" element={<ForbiddenPage />} />
        <Route path="news" element={<NewsPage />} />
        <Route path="news/:slug" element={<NewsDetailPage />} />

        {/* ===== Chỉ dành cho khách chưa đăng nhập ===== */}
        <Route element={<GuestRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        {/* ===== Cần đăng nhập (mọi vai trò) ===== */}
        <Route element={<ProtectedRoute />}>
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* ===== Chỉ Khách hàng (customer) ===== */}
      <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
        <Route path="wishlist" element={<WishlistPage />} />
      </Route>

        {/* ===== Chỉ Sales & Admin ===== */}
        <Route element={<ProtectedRoute allowedRoles={['sales', 'admin']} />}>
          <Route path="sales" element={<ComingSoonPage title="Khu vực nhân viên Sales" />} />
        </Route>

        {/* ===== Chỉ Admin ===== */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminPage />} />
            <Route path="brands" element={<AdminBrandsPage />} />
            <Route path="vehicles" element={<AdminVehiclesPage />} />
            <Route path="vehicles/new" element={<AdminVehicleFormPage />} />
            <Route path="vehicles/:id/edit" element={<AdminVehicleFormPage />} />
            <Route path="showrooms" element={<AdminShowroomsPage />} />
            <Route path="news" element={<AdminNewsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;