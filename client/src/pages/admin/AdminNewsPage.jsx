import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Newspaper, Tag, Pencil, Trash2, Plus, CheckCircle2, AlertCircle } from 'lucide-react';
import ImageUploader from '../../components/admin/ImageUploader.jsx';
import { getNewsList, createNews, updateNews, deleteNews } from '../../services/newsService.js';

const emptyForm = {
  title: '',
  type: 'news',
  summary: '',
  content: '',
  thumbnail: '',
  startDate: '',
  endDate: '',
  isPublished: true,
};

const toDateInput = (iso) => (iso ? String(iso).slice(0, 10) : '');

function AdminNewsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const { data: articles = [], isLoading } = useQuery({
    queryKey: ['news', 'admin'],
    queryFn: () => getNewsList({ includeDrafts: true }),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setSaving(true);

    const payload = {
      title: form.title.trim(),
      type: form.type,
      summary: form.summary.trim(),
      content: form.content.trim(),
      thumbnail: form.thumbnail,
      startDate: form.type === 'promotion' ? form.startDate || null : null,
      endDate: form.type === 'promotion' ? form.endDate || null : null,
      isPublished: form.isPublished,
    };

    try {
      if (editingId) {
        await updateNews(editingId, payload);
        setFeedback({ type: 'success', text: 'Đã cập nhật bài viết.' });
      } else {
        await createNews(payload);
        setFeedback({ type: 'success', text: 'Đã đăng bài viết mới.' });
      }
      setForm(emptyForm);
      setEditingId(null);
      queryClient.invalidateQueries({ queryKey: ['news'] });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Lưu bài viết thất bại',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (a) => {
    setEditingId(a._id);
    setForm({
      title: a.title,
      type: a.type,
      summary: a.summary,
      content: a.content,
      thumbnail: a.thumbnail || '',
      startDate: toDateInput(a.startDate),
      endDate: toDateInput(a.endDate),
      isPublished: a.isPublished !== false,
    });
    setFeedback({ type: '', text: '' });
  };

  const handleDelete = async (a) => {
    if (!window.confirm(`Xóa bài viết "${a.title}"?`)) return;
    try {
      await deleteNews(a._id);
      setFeedback({ type: 'success', text: 'Đã xóa bài viết.' });
      queryClient.invalidateQueries({ queryKey: ['news'] });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Xóa thất bại' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Quản lý Tin tức &amp; Khuyến mãi</h1>
        <p className="text-sm text-slate-500">Đăng tin ưu đãi, sự kiện và cẩm nang chọn mua xe lướt.</p>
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
            {editingId ? 'Chỉnh sửa bài viết' : 'Đăng bài viết mới'}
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

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">Tiêu đề *</label>
            <input
              type="text"
              required
              placeholder="VD: Ưu đãi tặng gói bảo dưỡng & hỗ trợ sang tên đầu năm 2027"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Chuyên mục</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            >
              <option value="news">Tin tức / Cẩm nang</option>
              <option value="promotion">Khuyến mãi</option>
            </select>
          </div>
        </div>

        {form.type === 'promotion' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Ngày bắt đầu ưu đãi</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Ngày kết thúc ưu đãi</label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Tóm tắt ngắn *</label>
          <textarea
            rows={2}
            required
            placeholder="Mô tả 1-2 câu thu hút người đọc..."
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Nội dung chi tiết *</label>
          <textarea
            rows={6}
            required
            placeholder="Viết nội dung bài viết (nhấn Enter để xuống đoạn)..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Ảnh bìa bài viết</label>
          <ImageUploader
            images={form.thumbnail ? [form.thumbnail] : []}
            onChange={(urls) => setForm({ ...form, thumbnail: urls[0] || '' })}
            multiple={false}
            label="Tải ảnh bìa"
          />
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
          />
          Xuất bản công khai ngay
        </label>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <Plus size={16} />
          {saving ? 'Đang lưu...' : editingId ? 'Lưu cập nhật' : 'Đăng bài viết'}
        </button>
      </form>

      {/* Danh sách bài viết */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-bold text-slate-900">Danh sách bài viết ({articles.length})</h2>
        {isLoading ? (
          <p className="text-sm text-slate-500">Đang tải...</p>
        ) : articles.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa có bài viết nào.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {articles.map((a) => (
              <div key={a._id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        a.type === 'promotion' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {a.type === 'promotion' ? <Tag size={12} /> : <Newspaper size={12} />}
                      {a.type === 'promotion' ? 'Khuyến mãi' : 'Tin tức'}
                    </span>
                    <span className="font-bold text-slate-900">{a.title}</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {new Date(a.createdAt).toLocaleDateString('vi-VN')} · {a.isPublished ? 'Đã xuất bản' : 'Bản nháp'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(a)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-blue-500 hover:text-blue-600"
                    title="Sửa"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(a)}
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

export default AdminNewsPage;