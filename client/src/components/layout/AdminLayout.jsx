import { NavLink, Outlet } from 'react-router';
import { Users, Tag, Car, ShieldCheck, MapPin, Newspaper } from 'lucide-react';

const adminLinks = [
  { to: '/admin', label: 'Tài khoản', icon: Users, end: true },
  { to: '/admin/brands', label: 'Hãng xe', icon: Tag, end: false },
  { to: '/admin/vehicles', label: 'Mẫu xe', icon: Car, end: false },
  { to: '/admin/showrooms', label: 'Showroom', icon: MapPin, end: false },
  { to: '/admin/news', label: 'Tin tức', icon: Newspaper, end: false }
];

function AdminLayout() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Thanh menu Admin bên trái */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <ShieldCheck size={22} className="text-blue-600" />
              <span className="font-bold text-slate-900">Quản trị hệ thống</span>
            </div>
            <nav className="flex gap-2 overflow-x-auto lg:flex-col">
              {adminLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`
                    }
                  >
                    <Icon size={18} />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Nội dung trang Admin con */}
        <div className="min-w-0 lg:col-span-9">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;