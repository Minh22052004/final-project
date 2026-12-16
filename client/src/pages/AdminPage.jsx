import { useEffect, useState } from 'react';
import { ShieldCheck, Users } from 'lucide-react';
import api from '../services/api.js';

function AdminPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/users')
      .then((res) => setUsers(res.data.data.users))
      .catch((err) => setError(err.response?.data?.message || 'Không tải được danh sách'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8 flex items-center gap-3">
        <ShieldCheck size={32} className="text-blue-600" />
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Trang quản trị (Admin)</h1>
          <p className="text-sm text-slate-500">Chỉ tài khoản có quyền Admin mới truy cập được khu vực này.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
          <Users size={20} className="text-blue-600" /> Danh sách tài khoản ({users.length})
        </h2>

        {loading && <p className="text-slate-500">Đang tải dữ liệu...</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Họ tên</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Vai trò</th>
                  <th className="py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 pr-4 font-medium text-slate-900">{u.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{u.email}</td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-slate-700">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {u.isActive ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default AdminPage;