import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Plus, Trash2, Save, AlertCircle } from 'lucide-react';
import ImageUploader from '../../components/admin/ImageUploader.jsx';
import {
  BODY_TYPES,
  FUEL_TYPES,
  TRANSMISSIONS,
  ORIGINS,
  VEHICLE_CONDITIONS,
  STOCK_STATUSES,
} from '../../constants/vehicleOptions.js';
import {
  getBrands,
  getVehicleDetail,
  createVehicle,
  updateVehicle,
} from '../../services/vehicleService.js';

const createEmptyVariant = () => ({
  name: '',
  price: 600000000,
  seats: 5,
  fuelType: 'gasoline',
  transmission: 'automatic',
  engine: '',
  horsepower: 120,
  fuelConsumption: 6.5,
  groundClearance: 160,
  airbags: 6,
  hasAdas: false,
});

const createEmptyColor = () => ({
  name: '',
  hexCode: '#B91C1C',
  images: [],
});

function AdminVehicleFormPage() {
  const { id } = useParams(); // Có id -> chế độ Sửa; không có -> chế độ Thêm mới
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Thông tin cơ bản
  const [form, setForm] = useState({
    name: '',
    brand: '',
    modelYear: 2026,
    bodyType: 'suv',
    origin: 'ckd',
    condition: 'used',
    mileageKm: 0,
    registrationCity: 'Hà Nội',
    stockStatus: 'available',
    description: '',
    highlightsText: '', // Nhập mỗi điểm nổi bật 1 dòng -> tự tách thành mảng khi gửi
    thumbnail: '',
    images: [],
    isFeatured: false,
    isActive: true,
  });

  // Danh sách phiên bản và màu sắc (thêm/xóa động)
  const [variants, setVariants] = useState([createEmptyVariant()]);
  const [colors, setColors] = useState([]);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const brandList = await getBrands(true);
        setBrands(brandList);

        if (isEdit) {
          const vehicle = await getVehicleDetail(id);
          setForm({
            name: vehicle.name,
            brand: vehicle.brand?._id || '',
            modelYear: vehicle.modelYear || 2026,
            bodyType: vehicle.bodyType,
            origin: vehicle.origin || 'ckd',
            condition: vehicle.condition || 'used',
            mileageKm: vehicle.mileageKm ?? 0,
            registrationCity: vehicle.registrationCity || '',
            stockStatus: vehicle.stockStatus || 'available',
            description: vehicle.description || '',
            highlightsText: (vehicle.highlights || []).join('\n'),
            thumbnail: vehicle.thumbnail || '',
            images: vehicle.images || [],
            isFeatured: Boolean(vehicle.isFeatured),
            isActive: vehicle.isActive !== false,
          });
          setVariants(vehicle.variants?.length ? vehicle.variants : [createEmptyVariant()]);
          setColors(vehicle.colors || []);
        } else if (brandList.length > 0) {
          setForm((prev) => ({ ...prev, brand: brandList[0]._id }));
        }
      } catch {
        setError('Không tải được dữ liệu mẫu xe');
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [id, isEdit]);

  // Helper cập nhật 1 ô trong mảng variants / colors
  const updateVariant = (index, field, value) => {
    setVariants((prev) => prev.map((v, i) => (i === index ? { ...v, [field]: value } : v)));
  };

  const updateColor = (index, field, value) => {
    setColors((prev) => prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    // Chuẩn hóa dữ liệu trước khi gửi (ép kiểu Number vì HTML input luôn trả chuỗi)
    const payload = {
      name: form.name.trim(),
      brand: form.brand,
      modelYear: Number(form.modelYear),
      bodyType: form.bodyType,
      origin: form.origin,
      condition: form.condition,
      mileageKm: Number(form.mileageKm || 0),
      registrationCity: form.registrationCity.trim(),
      stockStatus: form.stockStatus,
      description: form.description.trim(),
      highlights: form.highlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      thumbnail: form.thumbnail,
      images: form.images,
      isFeatured: form.isFeatured,
      isActive: form.isActive,
      variants: variants.map((v) => ({
        name: v.name.trim(),
        price: Number(v.price),
        seats: Number(v.seats),
        fuelType: v.fuelType,
        transmission: v.transmission,
        engine: v.engine.trim(),
        horsepower: Number(v.horsepower),
        fuelConsumption: Number(v.fuelConsumption || 0),
        groundClearance: Number(v.groundClearance || 150),
        airbags: Number(v.airbags || 2),
        hasAdas: Boolean(v.hasAdas),
      })),
      colors: colors
        .filter((c) => c.name.trim())
        .map((c) => ({
          name: c.name.trim(),
          hexCode: c.hexCode,
          images: c.images || [],
        })),
    };

    try {
      if (isEdit) {
        await updateVehicle(id, payload);
      } else {
        await createVehicle(payload);
      }
      navigate('/admin/vehicles');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors?.length) {
        setError(apiErrors.map((item) => `${item.field}: ${item.message}`).join(' · '));
      } else {
        setError(err.response?.data?.message || 'Lưu mẫu xe thất bại');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="py-12 text-center text-slate-500">Đang tải dữ liệu...</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/admin/vehicles" className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50">
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEdit ? 'Chỉnh sửa mẫu xe' : 'Thêm mẫu xe mới'}
          </h1>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <Save size={16} /> {saving ? 'Đang lưu...' : 'Lưu mẫu xe'}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ===== PHẦN 1: THÔNG TIN CƠ BẢN ===== */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-bold text-slate-900">1. Thông tin cơ bản</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Tên mẫu xe *</label>
            <input
              type="text"
              required
              placeholder="VD: Hyundai Tucson"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Hãng xe *</label>
            <select
              required
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            >
              {brands.map((b) => (
                <option key={b._id} value={b._id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Kiểu dáng *</label>
            <select
              value={form.bodyType}
              onChange={(e) => setForm({ ...form, bodyType: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            >
              {BODY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
                    <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Đời xe</label>
              <input
                type="number"
                value={form.modelYear}
                onChange={(e) => setForm({ ...form, modelYear: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Xuất xứ</label>
              <select
                value={form.origin}
                onChange={(e) => setForm({ ...form, origin: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              >
                {ORIGINS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Tình trạng xe</label>
            <select
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            >
              {VEHICLE_CONDITIONS.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Trạng thái kho</label>
            <select
              value={form.stockStatus}
              onChange={(e) => setForm({ ...form, stockStatus: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            >
              {STOCK_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Số km đã đi (ODO)</label>
            <input
              type="number"
              min={0}
              step={500}
              placeholder="VD: 18500"
              value={form.mileageKm}
              onChange={(e) => setForm({ ...form, mileageKm: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Biển số / Nơi đăng ký</label>
            <input
              type="text"
              placeholder="VD: Hà Nội, TP.HCM, Biển tỉnh..."
              value={form.registrationCity}
              onChange={(e) => setForm({ ...form, registrationCity: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Mô tả chi tiết *</label>
          <textarea
            rows={3}
            required
            placeholder="Mô tả ưu điểm, đối tượng khách hàng phù hợp..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Điểm nổi bật (mỗi dòng 1 ý)
          </label>
          <textarea
            rows={3}
            placeholder={"Cửa sổ trời toàn cảnh\nGói an toàn ADAS\nCamera 360 độ"}
            value={form.highlightsText}
            onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap gap-6 pt-1 text-sm">
          <label className="flex items-center gap-2 font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            />
            Hiển thị ở mục Xe nổi bật (Trang chủ)
          </label>
          <label className="flex items-center gap-2 font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Đang mở bán (hiển thị cho khách)
          </label>
        </div>
      </div>

      {/* ===== PHẦN 2: HÌNH ẢNH (CLOUDINARY) ===== */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-bold text-slate-900">2. Hình ảnh xe</h2>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Ảnh đại diện (Cover)</label>
          <ImageUploader
            images={form.thumbnail ? [form.thumbnail] : []}
            onChange={(urls) => setForm({ ...form, thumbnail: urls[0] || '' })}
            multiple={false}
            label="Tải ảnh đại diện"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Thư viện ảnh (Gallery)</label>
          <ImageUploader
            images={form.images}
            onChange={(urls) => setForm({ ...form, images: urls })}
            multiple={true}
            label="Thêm nhiều ảnh vào thư viện"
          />
        </div>
      </div>

      {/* ===== PHẦN 3: CÁC PHIÊN BẢN (VARIANTS) ===== */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">3. Các phiên bản ({variants.length}) *</h2>
          <button
            type="button"
            onClick={() => setVariants([...variants, createEmptyVariant()])}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-600 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50"
          >
            <Plus size={16} /> Thêm phiên bản
          </button>
        </div>

        <div className="space-y-4">
          {variants.map((v, idx) => (
            <div key={idx} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700">Phiên bản #{idx + 1}</span>
                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setVariants(variants.filter((_, i) => i !== idx))}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                  >
                    <Trash2 size={14} /> Xóa bản này
                  </button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Tên phiên bản *</label>
                  <input
                    type="text"
                    required
                    placeholder="VD: 2.0L Luxury"
                    value={v.name}
                    onChange={(e) => updateVariant(idx, 'name', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Giá niêm yết (VND) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={1000000}
                    value={v.price}
                    onChange={(e) => updateVariant(idx, 'price', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Động cơ *</label>
                  <input
                    type="text"
                    required
                    placeholder="VD: 2.0L Xăng"
                    value={v.engine}
                    onChange={(e) => updateVariant(idx, 'engine', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Nhiên liệu</label>
                  <select
                    value={v.fuelType}
                    onChange={(e) => updateVariant(idx, 'fuelType', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  >
                    {FUEL_TYPES.map((f) => (
                      <option key={f.value} value={f.value}>{f.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Hộp số</label>
                  <select
                    value={v.transmission}
                    onChange={(e) => updateVariant(idx, 'transmission', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  >
                    {TRANSMISSIONS.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Số chỗ *</label>
                  <input
                    type="number"
                    required
                    min={2}
                    max={16}
                    value={v.seats}
                    onChange={(e) => updateVariant(idx, 'seats', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Công suất (HP) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={v.horsepower}
                    onChange={(e) => updateVariant(idx, 'horsepower', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Tiêu hao (L/100km)</label>
                  <input
                    type="number"
                    min={0}
                    step="0.1"
                    value={v.fuelConsumption}
                    onChange={(e) => updateVariant(idx, 'fuelConsumption', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Khoảng sáng gầm (mm)</label>
                  <input
                    type="number"
                    min={0}
                    value={v.groundClearance}
                    onChange={(e) => updateVariant(idx, 'groundClearance', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Số túi khí</label>
                  <input
                    type="number"
                    min={0}
                    value={v.airbags}
                    onChange={(e) => updateVariant(idx, 'airbags', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(v.hasAdas)}
                      onChange={(e) => updateVariant(idx, 'hasAdas', e.target.checked)}
                    />
                    Có gói an toàn ADAS
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== PHẦN 4: MÀU SẮC & ẢNH THEO MÀU ===== */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">4. Màu sắc ngoại thất ({colors.length})</h2>
          <button
            type="button"
            onClick={() => setColors([...colors, createEmptyColor()])}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-600 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50"
          >
            <Plus size={16} /> Thêm màu
          </button>
        </div>

        {colors.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa thêm màu nào. Bấm "Thêm màu" để gắn ảnh theo từng màu xe.</p>
        ) : (
          <div className="space-y-4">
            {colors.map((c, idx) => (
              <div key={idx} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="color"
                    value={c.hexCode}
                    onChange={(e) => updateColor(idx, 'hexCode', e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded border border-slate-300"
                    title="Chọn mã màu"
                  />
                  <input
                    type="text"
                    placeholder="Tên màu (VD: Đỏ pha lê)"
                    value={c.name}
                    onChange={(e) => updateColor(idx, 'name', e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                  <span className="font-mono text-xs text-slate-500">{c.hexCode}</span>
                  <button
                    type="button"
                    onClick={() => setColors(colors.filter((_, i) => i !== idx))}
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Xóa màu
                  </button>
                </div>
                <ImageUploader
                  images={c.images || []}
                  onChange={(urls) => updateColor(idx, 'images', urls)}
                  multiple={true}
                  label="Tải ảnh xe màu này"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </form>
  );
}

export default AdminVehicleFormPage;