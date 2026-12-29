import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useWishlist } from '../hooks/useWishlist.js';
import { useCompare } from '../context/CompareContext.jsx';
import {
  Car,
  ChevronLeft,
  ChevronRight,
  CalendarCheck,
  Calculator,
  Scale,
  CheckCircle2,
  ShieldCheck,
  Users,
  Fuel,
  Settings2,
  Gauge,
  ArrowLeft,
  Heart,
} from 'lucide-react';
import { getVehicleDetail } from '../services/vehicleService.js';
import { formatPrice, formatVND, formatMileage } from '../utils/format.js';
import {
  BODY_TYPE_LABELS,
  FUEL_TYPE_LABELS,
  TRANSMISSION_LABELS,
  TRANSMISSION_SHORT_LABELS,
    STOCK_STATUS_LABELS,
    CONDITION_LABELS
} from '../constants/vehicleOptions.js';

const ORIGIN_LABELS = {
  ckd: 'Lắp ráp trong nước (CKD)',
  cbu: 'Nhập khẩu nguyên chiếc (CBU)',
};

// Component con nhận key={vehicle._id} -> tự reset state sạch sẽ khi chuyển sang xem xe khác
function VehicleDetailContent({ vehicle }) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const { isFavorited, toggleWishlist, canShowWishlist } = useWishlist();
const { isInCompare, toggleCompare } = useCompare();
const favorited = isFavorited(vehicle._id);
const compared = isInCompare(vehicle._id);
  // null = xem bộ ảnh mặc định của xe; số 0, 1, 2... = đang chọn màu ngoại thất tương ứng
  const [selectedColorIdx, setSelectedColorIdx] = useState(null);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [imgError, setImgError] = useState(false);

  const variants = vehicle.variants || [];
  const colors = vehicle.colors || [];
  const selectedVariant = variants[selectedVariantIdx] || variants[0];
  const selectedColor = selectedColorIdx !== null ? colors[selectedColorIdx] : null;

  // Bộ ảnh mặc định: gộp ảnh đại diện + thư viện ảnh (loại bỏ trùng lặp và chuỗi rỗng)
  const defaultGallery = [vehicle.thumbnail, ...(vehicle.images || [])]
    .filter(Boolean)
    .filter((url, idx, arr) => arr.indexOf(url) === idx);

  // Nếu màu đang chọn có ảnh riêng -> dùng ảnh của màu đó; ngược lại dùng bộ ảnh mặc định
  const colorHasOwnImages = Boolean(selectedColor?.images?.filter(Boolean).length);
  const gallery = colorHasOwnImages ? selectedColor.images.filter(Boolean) : defaultGallery;
  const currentImage = gallery[activeImgIdx] || gallery[0] || '';

  const handleSelectColor = (idx) => {
    setSelectedColorIdx(idx);
    setActiveImgIdx(0);
    setImgError(false);
  };

  const handlePrevImage = () => {
    setActiveImgIdx((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
    setImgError(false);
  };

  const handleNextImage = () => {
    setActiveImgIdx((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
    setImgError(false);
  };

  // Query string truyền sẵn sang trang Đặt lái thử & Tính giá lăn bánh
  const prefillQuery = selectedVariant
    ? `?vehicle=${encodeURIComponent(vehicle.slug)}&variant=${encodeURIComponent(selectedVariant.name)}`
    : `?vehicle=${encodeURIComponent(vehicle.slug)}`;

  const specRows = selectedVariant
    ? [
        { label: 'Tình trạng', value: vehicle.condition === 'new' ? 'Xe mới 100%' : 'Xe lướt / Đã qua sử dụng' },
        { label: 'Số km đã đi (ODO)', value: vehicle.condition === 'new' ? '0 km (Xe mới)' : formatMileage(vehicle.mileageKm) },
        { label: 'Biển số / Đăng ký', value: vehicle.registrationCity || 'Liên hệ showroom' },
        { label: 'Phiên bản', value: selectedVariant.name },
        { label: 'Giá niêm yết', value: formatVND(selectedVariant.price) },
        { label: 'Kiểu dáng', value: BODY_TYPE_LABELS[vehicle.bodyType] || vehicle.bodyType },
        { label: 'Đời xe / Xuất xứ', value: `${vehicle.modelYear} · ${ORIGIN_LABELS[vehicle.origin] || vehicle.origin}` },
        { label: 'Động cơ', value: selectedVariant.engine },
        { label: 'Công suất cực đại', value: `${selectedVariant.horsepower} mã lực (HP)` },
        { label: 'Nhiên liệu', value: FUEL_TYPE_LABELS[selectedVariant.fuelType] || selectedVariant.fuelType },
        { label: 'Hộp số', value: TRANSMISSION_LABELS[selectedVariant.transmission] || selectedVariant.transmission },
        {
          label: 'Tiêu hao nhiên liệu',
          value:
            selectedVariant.fuelType === 'electric'
              ? 'Thuần điện (0 L/100km)'
              : `${selectedVariant.fuelConsumption} L / 100km`,
        },
        { label: 'Số chỗ ngồi', value: `${selectedVariant.seats} chỗ` },
        { label: 'Khoảng sáng gầm', value: `${selectedVariant.groundClearance} mm` },
        { label: 'Số túi khí', value: `${selectedVariant.airbags} túi khí` },
        { label: 'Gói an toàn chủ động (ADAS)', value: selectedVariant.hasAdas ? 'Có trang bị' : 'Không' },
      ]
    : [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 space-y-10">
      {/* ===== BREADCRUMB ===== */}
      <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link to="/" className="hover:text-blue-600">Trang chủ</Link>
        <span>/</span>
        <Link to="/vehicles" className="hover:text-blue-600">Danh sách xe</Link>
        {vehicle.brand && (
          <>
            <span>/</span>
            <Link to={`/vehicles?brand=${vehicle.brand.slug}`} className="hover:text-blue-600">
              {vehicle.brand.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="font-medium text-slate-900">{vehicle.name}</span>
      </nav>

      {/* ===== NỬA TRÊN: GALLERY & CHỌN MÀU (TRÁI) + PHIÊN BẢN & HÀNH ĐỘNG O2O (PHẢI) ===== */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Cột trái: Ảnh + Thumbnail + Bộ chọn màu */}
        <div className="space-y-4 lg:col-span-7">
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            {!currentImage || imgError ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                <Car size={72} strokeWidth={1.2} />
                <span className="text-sm">Chưa có ảnh cho chế độ xem này</span>
              </div>
            ) : (
              <img
                src={currentImage}
                alt={`${vehicle.name}${selectedColor ? ` - màu ${selectedColor.name}` : ''}`}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            )}

            {/* Nhãn màu đang chọn */}
            {selectedColor && (
              <div className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-slate-900/75 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                <span
                  className="h-3 w-3 rounded-full border border-white/60"
                  style={{ backgroundColor: selectedColor.hexCode }}
                />
                Màu: {selectedColor.name}
              </div>
            )}

            {/* Nút chuyển ảnh trái / phải */}
            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label="Ảnh trước"
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-800 shadow hover:bg-white"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="Ảnh sau"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-800 shadow hover:bg-white"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>

          {/* Dải ảnh thu nhỏ (Thumbnails) */}
          {gallery.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {gallery.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveImgIdx(idx);
                    setImgError(false);
                  }}
                  className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    idx === activeImgIdx ? 'border-blue-600' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={url} alt={`Ảnh ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Bộ chọn màu ngoại thất */}
          {colors.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  Màu ngoại thất:{' '}
                  <span className="font-normal text-blue-600">
                    {selectedColor ? selectedColor.name : 'Tất cả ảnh mặc định'}
                  </span>
                </span>
                {selectedColorIdx !== null && (
                  <button
                    type="button"
                    onClick={() => handleSelectColor(null)}
                    className="text-xs font-medium text-slate-500 hover:text-blue-600 hover:underline"
                  >
                    Xem lại ảnh mặc định
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                {colors.map((color, idx) => {
                  const active = selectedColorIdx === idx;
                  return (
                    <button
                      key={color._id || `${color.name}-${idx}`}
                      type="button"
                      onClick={() => handleSelectColor(idx)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-100'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-slate-300 shadow-inner"
                        style={{ backgroundColor: color.hexCode }}
                      />
                      {color.name}
                    </button>
                  );
                })}
              </div>

              {selectedColor && !colorHasOwnImages && (
                <p className="text-xs text-slate-500">
                  * Màu {selectedColor.name} hiện chưa có bộ ảnh riêng, đang hiển thị ảnh mẫu mặc định.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Cột phải: Thông tin chính + Chọn phiên bản + Nút hành động O2O */}
        <div className="lg:col-span-5">
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">
                  {vehicle.brand?.name || 'Showroom'}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                  {BODY_TYPE_LABELS[vehicle.bodyType] || vehicle.bodyType}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                  Đời {vehicle.modelYear}
                </span>
              </div>
              <h1 className="mt-2 text-3xl font-bold text-slate-900">{vehicle.name}</h1>

              {selectedVariant && (
                <div className="mt-3">
                  <div className="text-3xl font-bold text-red-600">
                    {formatVND(selectedVariant.price)}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Giá niêm yết bản <strong>{selectedVariant.name}</strong> ({formatPrice(selectedVariant.price)}) · Chưa bao gồm chi phí lăn bánh
                  </p>
                                <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                  {CONDITION_LABELS[vehicle.condition] || 'Xe lướt'} · {formatMileage(vehicle.mileageKm)}
                </span>
                {vehicle.registrationCity && (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                    Biển {vehicle.registrationCity}
                  </span>
                )}
                <span
                  className={`rounded-full px-3 py-1 font-semibold ${
                    vehicle.stockStatus === 'sold'
                      ? 'bg-slate-200 text-slate-700'
                      : vehicle.stockStatus === 'deposited'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-green-100 text-green-700'
                  }`}
                >
                  {STOCK_STATUS_LABELS[vehicle.stockStatus] || 'Sẵn xe'}
                </span>
              </div>
                </div>
                
              )}
            </div>

            {/* Bộ chọn phiên bản */}
            {variants.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">
                  Chọn phiên bản ({variants.length}):
                </p>
                <div className="space-y-2">
                  {variants.map((variant, idx) => {
                    const active = idx === selectedVariantIdx;
                    return (
                      <button
                        key={variant._id || variant.name}
                        type="button"
                        onClick={() => setSelectedVariantIdx(idx)}
                        className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition ${
                          active
                            ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-100'
                            : 'border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <span className={`font-semibold ${active ? 'text-blue-700' : 'text-slate-900'}`}>
                          {variant.name}
                        </span>
                        <span className={`font-bold ${active ? 'text-red-600' : 'text-slate-700'}`}>
                          {formatPrice(variant.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4 thông số nhanh của phiên bản đang chọn */}
            {selectedVariant && (
              <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-4 text-xs sm:grid-cols-4">
                <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                  <Users size={16} className="mx-auto mb-1 text-blue-600" />
                  <div className="font-bold text-slate-900">{selectedVariant.seats} chỗ</div>
                  <div className="text-slate-500">Số chỗ</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                  <Fuel size={16} className="mx-auto mb-1 text-blue-600" />
                  <div className="font-bold text-slate-900">
                    {FUEL_TYPE_LABELS[selectedVariant.fuelType] || selectedVariant.fuelType}
                  </div>
                  <div className="text-slate-500">Nhiên liệu</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                  <Settings2 size={16} className="mx-auto mb-1 text-blue-600" />
                  <div className="font-bold text-slate-900">
                    {TRANSMISSION_SHORT_LABELS[selectedVariant.transmission] || selectedVariant.transmission}
                  </div>
                  <div className="text-slate-500">Hộp số</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                  <Gauge size={16} className="mx-auto mb-1 text-blue-600" />
                  <div className="font-bold text-slate-900">{selectedVariant.horsepower} HP</div>
                  <div className="text-slate-500">Công suất</div>
                </div>
              </div>
            )}

                      {/* Các nút hành động O2O */}
          <div className="space-y-2.5">
            {vehicle.stockStatus === 'sold' ? (
              <Link
                to="/vehicles"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-700 py-3 font-semibold text-white hover:bg-slate-800"
              >
                Xe này đã bán · Xem xe tương tự tại salon
              </Link>
            ) : (
              <Link
                to={`/test-drive${prefillQuery}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                <CalendarCheck size={18} /> Đặt lịch xem xe &amp; lái thử
              </Link>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to={`/calculator${prefillQuery}`}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 py-2.5 text-sm font-medium text-slate-800 hover:border-blue-500 hover:text-blue-600"
              >
                <Calculator size={16} /> Tính lăn bánh
              </Link>
                            <button
                type="button"
                onClick={() => toggleCompare(vehicle)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-sm font-medium transition ${
                  compared
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-300 text-slate-800 hover:border-blue-500 hover:text-blue-600'
                }`}
              >
                <Scale size={16} /> {compared ? 'Đang so sánh' : 'Thêm so sánh'}
              </button>
            </div>

            {canShowWishlist && (
              <button
                type="button"
                onClick={() => toggleWishlist(vehicle._id)}
                className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-medium transition ${
                  favorited
                    ? 'border-red-300 bg-red-50 text-red-600'
                    : 'border-slate-200 text-slate-700 hover:border-red-300 hover:text-red-600'
                }`}
              >
                <Heart size={16} className={favorited ? 'fill-red-500 text-red-500' : ''} />
                {favorited ? 'Đã lưu trong Xe yêu thích' : 'Lưu vào Xe yêu thích'}
              </button>
            )}
            </div>

            <div className="rounded-xl bg-blue-50/70 p-3.5 text-xs text-slate-700 space-y-1.5">
              <p className="font-semibold text-blue-800">Cam kết chất lượng tại salon:</p>
              <p>✓ Không đâm đụng, không ngập nước, động cơ &amp; hộp số nguyên bản</p>
              <p>✓ Hồ sơ pháp lý minh bạch, hỗ trợ sang tên &amp; kiểm tra hãng toàn quốc</p>
            </div>
          </div>
          </div>
        </div>
      

      {/* ===== MÔ TẢ & ĐIỂM NỔI BẬT ===== */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="mb-3 text-xl font-bold text-slate-900">Tổng quan về {vehicle.name}</h2>
          <p className="leading-relaxed text-slate-600">{vehicle.description}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-slate-900">
            <ShieldCheck size={20} className="text-blue-600" /> Điểm nổi bật
          </h2>
          {vehicle.highlights?.length > 0 ? (
            <ul className="space-y-2.5 text-sm text-slate-700">
              {vehicle.highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-green-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">Đang cập nhật trang bị nổi bật.</p>
          )}
        </div>
      </div>

      {/* ===== BẢNG THÔNG SỐ KỸ THUẬT CỦA PHIÊN BẢN ĐANG CHỌN ===== */}
      {selectedVariant && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-slate-900">
            Thông số kỹ thuật – {vehicle.name} {selectedVariant.name}
          </h2>
          <div className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
            {specRows.map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5 text-sm">
                <span className="text-slate-500">{row.label}</span>
                <span className="text-right font-semibold text-slate-900">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== ĐỐI CHIẾU NHANH CÁC PHIÊN BẢN CỦA CÙNG MẪU XE ===== */}
      {variants.length > 1 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold text-slate-900">So sánh nhanh các phiên bản {vehicle.name}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Phiên bản</th>
                  <th className="py-3 pr-4">Giá niêm yết</th>
                  <th className="py-3 pr-4">Động cơ / Công suất</th>
                  <th className="py-3 pr-4">Số chỗ</th>
                  <th className="py-3 pr-4">Túi khí</th>
                  <th className="py-3">ADAS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {variants.map((v, idx) => (
                  <tr
                    key={v._id || v.name}
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`cursor-pointer transition ${
                      idx === selectedVariantIdx ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 pr-4 font-semibold text-slate-900">{v.name}</td>
                    <td className="py-3 pr-4 font-bold text-red-600">{formatPrice(v.price)}</td>
                    <td className="py-3 pr-4 text-slate-600">{v.engine} ({v.horsepower} HP)</td>
                    <td className="py-3 pr-4 text-slate-600">{v.seats} chỗ</td>
                    <td className="py-3 pr-4 text-slate-600">{v.airbags}</td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          v.hasAdas ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {v.hasAdas ? 'Có' : 'Không'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

function VehicleDetailPage() {
  const { slug } = useParams();

  const { data: vehicle, isLoading, isError } = useQuery({
    queryKey: ['vehicle', slug],
    queryFn: () => getVehicleDetail(slug),
  });

  if (isLoading) {
    return (
      <section className="mx-auto max-w-7xl animate-pulse px-4 py-10 space-y-6">
        <div className="h-4 w-64 rounded bg-slate-200" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="aspect-[16/10] rounded-2xl bg-slate-200 lg:col-span-7" />
          <div className="h-96 rounded-2xl bg-slate-200 lg:col-span-5" />
        </div>
      </section>
    );
  }

  if (isError || !vehicle) {
    return (
      <section className="mx-auto flex max-w-md flex-col items-center justify-center gap-4 px-4 py-28 text-center">
        <Car size={56} className="text-slate-300" />
        <h1 className="text-2xl font-bold text-slate-900">Không tìm thấy mẫu xe</h1>
        <p className="text-sm text-slate-500">Mẫu xe bạn tìm có thể đã ngừng kinh doanh hoặc đường dẫn không đúng.</p>
        <Link
          to="/vehicles"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft size={16} /> Quay lại danh sách xe
        </Link>
      </section>
    );
  }

  return <VehicleDetailContent key={vehicle._id} vehicle={vehicle} />;
}

export default VehicleDetailPage;