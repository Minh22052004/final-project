import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MapPin, Pencil, Trash2, Plus, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import ImageUploader from '../../components/admin/ImageUploader.jsx';
import {
  getShowrooms,
  createShowroom,
  updateShowroom,
  deleteShowroom,
} from '../../services/showroomService.js';

const emptyForm = {
  name: '',
  address: '',
  city: 'Phú Thọ',
  phone: '',
  email: '',
  openingHours: '08:00 - 18:00 (Thứ 2 – Chủ nhật)',
  lat: '',
  lng: '',
  image: '',
  description: '',
};

function AdminShowroomsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const { data: showrooms = [], isLoading } = useQuery({
    queryKey: ['showrooms', 'admin'],
    queryFn: () => getShowrooms(true),
  });

  // Tiện ích: dán nhanh cặp tọa độ từ Google Maps (VD: "21.41234, 105.12345") -> tự tách lat & lng
  const handlePasteCoords = (text) => {
    const parts = text.split(',').map((s) => s.trim());
    if (parts.length === 2 && !Number.isNaN(Number(parts[0])) && !Number.isNaN(Number(parts[1]))) {
      setForm((prev) => ({ ...prev, lat: parts[0], lng: parts[1] }));
      setFeedback({ type: 'success', text: 'Đã tự động điền vĩ độ & kinh độ!' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      openingHours: form.openingHours.trim(),
      location: { lat: Number(form.lat), lng: Number(form.lng) },
      image: form.image,
      description: form.description.trim(),
    };

    try {
      if (editingId) {
        await updateShowroom(editingId, payload);
        setFeedback({ type: 'success', text: 'Đã cập nhật thông tin showroom.' });
      } else {
        await createShowroom(payload);
        setFeedback({ type: 'success', text: 'Đã thêm showroom mới.' });
      }
      setForm(emptyForm);
      setEditingId(null);
      queryClient.invalidateQueries({ queryKey: ['showrooms'] });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Lưu showroom thất bại',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (s) => {
    setEditingId(s._id);
    setForm({
      name: s.name,
      address: s.address,
      city: s.city,
      phone: s.phone,
      email: s.email || '',
      openingHours: s.openingHours || '',
      lat: String(s.location?.lat ?? ''),
      lng: String(s.location?.lng ?? ''),
      image: s.image || '',
      description: s.description || '',
    });
    setFeedback({ type: '', text: '' });
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`Xóa showroom "${s.name}"?`)) return;
    try {
      await deleteShowroom(s._id);
      setFeedback({ type: 'success', text: `Đã xóa ${s.name}.` });
      queryClient.invalidateQueries({ queryKey: ['showrooms'] });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Xóa thất bại' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Quản lý Hệ thống Showroom</h1>
        <p className="text-sm text-slate-500">Quản lý địa chỉ, giờ mở cửa và tọa độ bản đồ các cơ sở.</p>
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

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">
            {editingId ? 'Chỉnh sửa showroom' : 'Thêm showroom mới'}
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
            <label className="mb-1 block text-sm font-medium text-slate-700">Tên showroom *</label>
            <input
              type="text"
              required
              placeholder="VD: Auto 79 – Cơ sở Cẩm Khê"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Tỉnh / Thành phố *</label>
            <input
              type="text"
              required
              placeholder="VD: Phú Thọ"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">Địa chỉ chi tiết *</label>
            <input
              type="text"
              required
              placeholder="Số nhà, đường, thị trấn/phường, huyện/quận..."
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Số điện thoại / Hotline *</label>
            <input
              type="tel"
              required
              placeholder="09xx xxx xxx"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Giờ mở cửa</label>
            <input
              type="text"
              value={form.openingHours}
              onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Khu vực tọa độ GPS */}
        <div className="rounded-xl bg-slate-50 p-4 space-y-3 border border-slate-200">
          <div className="text-xs text-slate-600">
            <strong>Cách lấy tọa độ thật:</strong> Mở Google Maps → chuột phải đúng vị trí salon Auto 79 → bấm vào dòng số tọa độ trên cùng để copy → dán vào ô bên dưới:
          </div>
          <input
            type="text"
            placeholder="Dán nhanh từ Google Maps (VD: 21.41234, 105.12345)..."
            onChange={(e) => handlePasteCoords(e.target.value)}
            className="w-full rounded-lg border border-dashed border-blue-400 bg-white px-3.5 py-2 text-sm outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Vĩ độ (Lat) *</label>
              <input
                type="number"
                step="any"
                required
                placeholder="21.41234"
                value={form.lat}
                onChange={(e) => setForm({ ...form, lat: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Kinh độ (Lng) *</label>
              <input
                type="number"
                step="any"
                required
                placeholder="105.12345"
                value={form.lng}
                onChange={(e) => setForm({ ...form, lng: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Ảnh showroom (tùy chọn)</label>
          <ImageUploader
            images={form.image ? [form.image] : []}
            onChange={(urls) => setForm({ ...form, image: urls[0] || '' })}
            multiple={false}
            label="Tải ảnh mặt tiền showroom"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <Plus size={16} />
          {saving ? 'Đang lưu...' : editingId ? 'Lưu cập nhật' : 'Thêm showroom'}
        </button>
      </form>

      {/* Danh sách showroom */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-bold text-slate-900">Danh sách showroom ({showrooms.length})</h2>
        {isLoading ? (
          <p className="text-sm text-slate-500">Đang tải...</p>
        ) : showrooms.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa có showroom nào. Hãy thêm cơ sở Auto 79 Cẩm Khê ở form trên!</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {showrooms.map((s) => (
              <div key={s._id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <MapPin size={16} className="text-blue-600" /> {s.name}
                  </div>
                  <p className="text-sm text-slate-600">{s.address} · {s.city}</p>
                  <p className="text-xs text-slate-500">
                    📞 {s.phone} · 🕒 {s.openingHours} · GPS: {s.location?.lat}, {s.location?.lng}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`https://www.google.com/maps?q=${s.location?.lat},${s.location?.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-blue-500 hover:text-blue-600"
                    title="Xem trên Google Maps"
                  >
                    <ExternalLink size={15} />
                  </a>
                  <button
                    onClick={() => handleEdit(s)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-blue-500 hover:text-blue-600"
                    title="Sửa"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(s)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-red-500 hover:text-red-600"
                    title="Xóa"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminShowroomsPage;