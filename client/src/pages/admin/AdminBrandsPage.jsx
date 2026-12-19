import { useEffect, useState } from 'react';
import { Pencil, Trash2, Plus, AlertCircle, CheckCircle2 } from 'lucide-react';
import ImageUploader from '../../components/admin/ImageUploader.jsx';
import {
  getBrands,
  createBrand,
  updateBrand,
  deleteBrand,
} from '../../services/vehicleService.js';

const emptyForm = { name: '', country: '', description: '', logo: '' };

function AdminBrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null); // null = thêm mới, có ID = đang sửa
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadBrands = async () => {
    try {
      const data = await getBrands(true);
      setBrands(data);
    } catch {
      setFeedback({ type: 'error', text: 'Không tải được danh sách hãng xe' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBrands();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setSaving(true);

    try {
      if (editingId) {
        await updateBrand(editingId, form);
        setFeedback({ type: 'success', text: 'Đã cập nhật hãng xe.' });
      } else {
        await createBrand(form);
        setFeedback({ type: 'success', text: 'Đã thêm hãng xe mới.' });
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadBrands();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Thao tác thất bại',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (brand) => {
    setEditingId(brand._id);
    setForm({
      name: brand.name,
      country: brand.country || '',
      description: brand.description || '',
      logo: brand.logo || '',
    });
    setFeedback({ type: '', text: '' });
  };

  const handleDelete = async (brand) => {
    if (!window.confirm(`Bạn chắc chắn muốn xóa hãng "${brand.name}"?`)) return;
    setFeedback({ type: '', text: '' });

    try {
      await deleteBrand(brand._id);
      setFeedback({ type: 'success', text: `Đã xóa hãng ${brand.name}.` });
      if (editingId === brand._id) {
        setEditingId(null);
        setForm(emptyForm);
      }
      await loadBrands();
    } catch (err) {
      // Nếu hãng đang có xe -> server trả 409 kèm thông báo rõ ràng
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Không thể xóa hãng xe',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Quản lý Hãng xe</h1>
        <p className="text-sm text-slate-500">Thêm, sửa hoặc xóa các thương hiệu ô tô đang kinh doanh.</p>
      </div>

      {feedback.text && (
        <div
          className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm ${
            feedback.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Form Thêm / Sửa hãng */}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">
            {editingId ? 'Chỉnh sửa hãng xe' : 'Thêm hãng xe mới'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
              className="text-sm text-slate-500 hover:text-slate-900"
            >
              Hủy chỉnh sửa
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Tên hãng *</label>
            <input
              type="text"
              required
              placeholder="VD: Hyundai"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Quốc gia</label>
            <input
              type="text"
              placeholder="VD: Hàn Quốc"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Mô tả ngắn</label>
          <input
            type="text"
            placeholder="Giới thiệu ngắn về hãng xe..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Logo hãng (tùy chọn)</label>
          <ImageUploader
            images={form.logo ? [form.logo] : []}
            onChange={(urls) => setForm({ ...form, logo: urls[0] || '' })}
            multiple={false}
            folder="brands"
            label="Chọn ảnh logo"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <Plus size={16} />
          {saving ? 'Đang lưu...' : editingId ? 'Lưu cập nhật' : 'Thêm hãng xe'}
        </button>
      </form>

      {/* Bảng danh sách hãng */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-bold text-slate-900">Danh sách hãng xe ({brands.length})</h2>
        {loading ? (
          <p className="text-sm text-slate-500">Đang tải...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Logo</th>
                  <th className="py-3 pr-4">Tên hãng</th>
                  <th className="py-3 pr-4">Quốc gia</th>
                  <th className="py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {brands.map((brand) => (
                  <tr key={brand._id}>
                    <td className="py-3 pr-4">
                      {brand.logo ? (
                        <img src={brand.logo} alt={brand.name} className="h-9 w-12 rounded object-contain bg-slate-50 p-1" />
                      ) : (
                        <span className="inline-block rounded bg-slate-100 px-2 py-1 text-xs text-slate-500">Chưa có</span>
                      )}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      {brand.name}
                      <span className="block text-xs font-normal text-slate-400">/{brand.slug}</span>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{brand.country || '—'}</td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => handleEdit(brand)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-blue-500 hover:text-blue-600"
                          title="Sửa"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(brand)}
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

export default AdminBrandsPage;