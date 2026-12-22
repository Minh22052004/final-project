import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Plus, Pencil, Trash2, Car, Search, Star } from 'lucide-react';
import { getVehicles, deleteVehicle } from '../../services/vehicleService.js';
import { BODY_TYPE_LABELS } from '../../constants/vehicleOptions.js';
import { formatPrice } from '../../utils/format.js';

function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [error, setError] = useState('');

  const loadVehicles = async () => {
    try {
      const data = await getVehicles({ includeInactive: true, limit: 100 });
      setVehicles(data);
    } catch {
      setError('Không tải được danh sách mẫu xe');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  const handleDelete = async (vehicle) => {
    if (!window.confirm(`Xóa mẫu xe "${vehicle.name}"? Hành động này không thể hoàn tác.`)) return;
    try {
      await deleteVehicle(vehicle._id);
      setVehicles((prev) => prev.filter((v) => v._id !== vehicle._id));
    } catch (err) {
      setError(err.response?.data?.message || 'Xóa mẫu xe thất bại');
    }
  };

  // Lọc nhanh trên giao diện theo tên xe hoặc tên hãng
  const filtered = vehicles.filter((v) => {
    const q = keyword.trim().toLowerCase();
    if (!q) return true;
    return v.name.toLowerCase().includes(q) || v.brand?.name?.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản lý Mẫu xe</h1>
          <p className="text-sm text-slate-500">Tổng cộng {vehicles.length} mẫu xe trong cơ sở dữ liệu.</p>
        </div>
        <Link
          to="/admin/vehicles/new"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} /> Thêm mẫu xe
        </Link>
      </div>

      {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {/* Thanh tìm nhanh */}
        <div className="relative mb-4 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo tên xe hoặc hãng..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Đang tải danh sách xe...</p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">Không tìm thấy mẫu xe nào.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Xe</th>
                  <th className="py-3 pr-4">Hãng / Kiểu dáng</th>
                  <th className="py-3 pr-4">Giá từ</th>
                  <th className="py-3 pr-4">Phiên bản</th>
                  <th className="py-3 pr-4">Trạng thái</th>
                  <th className="py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((vehicle) => (
                  <tr key={vehicle._id}>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 text-slate-400">
                          {vehicle.thumbnail ? (
                            <img src={vehicle.thumbnail} alt={vehicle.name} className="h-full w-full object-cover" />
                          ) : (
                            <Car size={20} />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                            {vehicle.name}
                            {vehicle.isFeatured && (
                              <Star size={14} className="fill-amber-400 text-amber-400" title="Xe nổi bật" />
                            )}
                          </div>
                          <span className="text-xs text-slate-400">Đời {vehicle.modelYear}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-800">{vehicle.brand?.name || '—'}</div>
                      <span className="text-xs text-slate-500">
                        {BODY_TYPE_LABELS[vehicle.bodyType] || vehicle.bodyType}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-semibold text-red-600">
                      {formatPrice(vehicle.minPrice)}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{vehicle.variants?.length || 0} bản</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          vehicle.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {vehicle.isActive ? 'Đang bán' : 'Đã ẩn'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-2">
                        <Link
                          to={`/admin/vehicles/${vehicle._id}/edit`}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-blue-500 hover:text-blue-600"
                          title="Sửa"
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          onClick={() => handleDelete(vehicle)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-red-500 hover:text-red-600"
                          title="Xóa"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminVehiclesPage;