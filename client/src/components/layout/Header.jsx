import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { CarFront, Menu, X, User, LogOut, ShieldCheck, Briefcase, Heart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWishlist } from '../../hooks/useWishlist.js';

const navItems = [
  { label: 'Trang chủ', to: '/' },
  { label: 'Danh sách xe', to: '/vehicles' },
  { label: 'So sánh', to: '/compare' },
  { label: 'Tính giá lăn bánh', to: '/calculator' },
  { label: 'Hệ thống showroom', to: '/showrooms' },
  { label: 'Tin tức', to: '/news' }
];

const navLinkClass = ({ isActive }) =>
  `font-medium transition hover:text-blue-600 ${isActive ? 'text-blue-600' : 'text-slate-700'}`;

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { wishlistCount } = useWishlist();

  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <CarFront className="text-blue-600" size={28} />
          Auto<span className="text-blue-600">79</span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Khu vực tài khoản (máy tính) */}
        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-200"
                >
                  <ShieldCheck size={16} className="text-blue-600" /> Quản trị
                </Link>
              )}
              {user.role === 'sales' && (
                <Link
                  to="/sales"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-200"
                >
                  <Briefcase size={16} className="text-blue-600" /> Sales
                </Link>
              )}
              {user.role === 'customer' && (
              <Link
                to="/wishlist"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-600"
              >
                <Heart size={16} className={wishlistCount > 0 ? 'fill-red-500 text-red-500' : ''} />
                Yêu thích {wishlistCount > 0 ? `(${wishlistCount})` : ''}
              </Link>
            )}
              <Link
                to="/profile"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <User size={16} /> {user.name}
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut size={16} /> Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-blue-600">
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Đăng ký
              </Link>
            </>
          )}
        </div>

        {/* Nút mở menu điện thoại */}
        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden" aria-label="Mở menu">
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Menu điện thoại */}
      {isMenuOpen && (
        <nav className="flex flex-col gap-3 border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={navLinkClass}
              onClick={() => setIsMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <hr className="border-slate-200" />
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="font-medium text-blue-600">
                  Trang quản trị (Admin)
                </Link>
              )}
              {user.role === 'sales' && (
                <Link to="/sales" onClick={() => setIsMenuOpen(false)} className="font-medium text-blue-600">
                  Khu vực Sales
                </Link>
              )}
              <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="font-medium text-slate-700">
                Hồ sơ ({user.name})
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-red-200 py-2 text-center font-medium text-red-600"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <div className="flex gap-2">
              <Link
                to="/login"
                onClick={() => setIsMenuOpen(false)}
                className="flex-1 rounded-lg border border-slate-300 py-2 text-center font-medium text-slate-700"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                onClick={() => setIsMenuOpen(false)}
                className="flex-1 rounded-lg bg-blue-600 py-2 text-center font-medium text-white"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}

export default Header;