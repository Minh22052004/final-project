import { useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Scale, X, Plus, Car, Trash2, CalendarCheck } from 'lucide-react';
import { useCompare } from '../context/CompareContext.jsx';
import { getVehicles, getVehicleDetail } from '../services/vehicleService.js';
import { formatPrice, formatVND, formatMileage } from '../utils/format.js';
import {
  BODY_TYPE_LABELS,
  FUEL_TYPE_LABELS,
  TRANSMISSION_LABELS,
  CONDITION_LABELS,
  STOCK_STATUS_LABELS,
} from '../constants/vehicleOptions.js';

const ORIGIN_LABELS = { ckd: 'Lắp ráp (CKD)', cbu: 'Nhập khẩu (CBU)' };

function ComparePage() {
  const { compareItems, maxCompare, toggleCompare, removeCompare, clearCompare } = useCompare();
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  // Lưu chỉ số phiên bản đang chọn của từng xe theo _id: { [vehicleId]: variantIndex }
  const [variantMap, setVariantMap] = useState({});

  const compareIds = compareItems.map((item) => item._id);

  // Tải thông tin chi tiết đầy đủ cho tất cả xe đang so sánh
  const { data: comparedVehicles = [], isLoading } = useQuery({
    queryKey: ['compare-vehicles', compareIds],
    queryFn: async () => {
      const results = await Promise.all(
        compareIds.map((id) => getVehicleDetail(id).catch(() => null)),
      );
      return results.filter(Boolean);
    },
    enabled: compareIds.length > 0,
  });

  // Tải danh sách toàn bộ xe để người dùng chọn thêm trực tiếp ngay tại trang So sánh
  const { data: allVehicles = [] } = useQuery({
    queryKey: ['vehicles', 'all-for-compare'],
    queryFn: () => getVehicles({ limit: 100 }),
  });

  const availableToAdd = allVehicles.filter((v) => !compareIds.includes(v._id));

  const getSelectedVariant = (vehicle) => {
    const idx = variantMap[vehicle._id] || 0;
    return vehicle.variants?.[idx] || vehicle.variants?.[0] || {};
  };

  // Định nghĩa các hàng thông số so sánh (phù hợp cả salon xe lướt lẫn xe mới)
  const specRows = [
    {
      label: 'Giá bán',
      getValue: (v, vr) => formatVND(vr.price),
      highlightClass: 'font-bold text-red-600',
    },
    {
      label: 'Tình trạng',
      getValue: (v) => CONDITION_LABELS[v.condition] || 'Xe lướt',
    },
    {
      label: 'Đời xe',
      getValue: (v) => String(v.modelYear),
    },
    {
      label: 'Số km đã đi (ODO)',
      getValue: (v) => (v.condition === 'new' ? '0 km (Xe mới)' : formatMileage(v.mileageKm)),
    },
    {
      label: 'Biển số / Đăng ký',
      getValue: (v) => v.registrationCity || 'Liên hệ',
    },
    {
      label: 'Trạng thái kho',
      getValue: (v) => STOCK_STATUS_LABELS[v.stockStatus] || 'Sẵn xe',
    },
    {
      label: 'Kiểu dáng',
      getValue: (v) => BODY_TYPE_LABELS[v.bodyType] || v.bodyType,
    },
    {
      label: 'Xuất xứ',
      getValue: (v) => ORIGIN_LABELS[v.origin] || v.origin,
    },
    {
      label: 'Số chỗ ngồi',
      getValue: (v, vr) => `${vr.seats || '—'} chỗ`,
    },
    {
      label: 'Động cơ',
      getValue: (v, vr) => vr.engine || '—',
    },
    {
      label: 'Công suất cực đại',
      getValue: (v, vr) => `${vr.horsepower || 0} HP`,
    },
    {
      label: 'Nhiên liệu',
      getValue: (v, vr) => FUEL_TYPE_LABELS[vr.fuelType] || vr.fuelType || '—',
    },
    {
      label: 'Tiêu hao nhiên liệu',
      getValue: (v, vr) =>
        vr.fuelType === 'electric' ? 'Thuần điện (0L)' : `${vr.fuelConsumption ?? 0} L/100km`,
    },
    {
      label: 'Hộp số',
      getValue: (v, vr) => TRANSMISSION_LABELS[vr.transmission] || vr.transmission || '—',
    },
    {
      label: 'Khoảng sáng gầm',
      getValue: (v, vr) => `${vr.groundClearance || 0} mm`,
    },
    {
      label: 'Số túi khí',
      getValue: (v, vr) => `${vr.airbags ?? 0} túi khí`,
    },
    {
      label: 'Gói an toàn ADAS',
      getValue: (v, vr) => (vr.hasAdas ? 'Có trang bị' : 'Không'),
    },
  ];

  // Kiểm tra 1 hàng có giá trị KHÁC NHAU giữa các xe không (chỉ tính khi so >= 2 xe)
  const isRowDifferent = (row) => {
    if (comparedVehicles.length < 2) return false;
    const values = comparedVehicles.map((v) => row.getValue(v, getSelectedVariant(v)));
    return new Set(values).size > 1;
  };

  const visibleRows = onlyDifferences ? specRows.filter(isRowDifferent) : specRows;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-3xl font-bold text-slate-900">
            <Scale size={28} className="text-blue-600" /> So sánh xe
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Đặt cạnh nhau tối đa {maxCompare} xe để dễ dàng nhận ra điểm khác biệt về giá, ODO và trang bị.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {comparedVehicles.length >= 2 && (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={onlyDifferences}
                onChange={(e) => setOnlyDifferences(e.target.checked)}
                className="h-4 w-4 accent-blue-600"
              />
              Chỉ hiện điểm khác biệt
            </label>
          )}

          {compareItems.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <Trash2 size={15} /> Xóa tất cả
            </button>
          )}
        </div>
      </div>

      {/* Thanh chọn thêm xe nhanh */}
      {compareItems.length < maxCompare && availableToAdd.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
            <Plus size={16} className="text-blue-600" /> Thêm xe để so sánh ({compareItems.length}/{maxCompare}):
          </span>
          <select
            defaultValue=""
            onChange={(e) => {
              const found = allVehicles.find((v) => v._id === e.target.value);
              if (found) toggleCompare(found);
              e.target.value = '';
            }}
            className="min-w-64 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="" disabled>-- Chọn một mẫu xe trong salon --</option>
            {availableToAdd.map((v) => (
              <option key={v._id} value={v._id}>
                {v.name} ({v.modelYear}) – {formatPrice(v.minPrice)}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Nội dung bảng so sánh */}
      {compareItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <Scale size={48} className="mb-3 text-slate-300" />
          <h2 className="text-lg font-bold text-slate-900">Chưa có xe nào trong danh sách so sánh</h2>
          <p className="mt-1 text-sm text-slate-500">
            Chọn xe ngay ở ô phía trên hoặc bấm nút "So sánh" trên trang Danh sách xe.
          </p>
          <Link
            to="/vehicles"
            className="mt-5 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Đi tới Danh sách xe
          </Link>
        </div>
      ) : isLoading ? (
        <p className="py-16 text-center text-slate-500">Đang tải thông số so sánh...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70">
                <th className="w-48 p-4 align-top font-bold text-slate-700">
                  Thông số
                  {comparedVehicles.length >= 2 && (
                    <p className="mt-2 text-xs font-normal text-amber-700">
                      * Ô nền vàng = điểm khác biệt
                    </p>
                  )}
                </th>

                {comparedVehicles.map((vehicle) => {
                  const cover = vehicle.thumbnail || vehicle.images?.[0] || '';
                  const selectedIdx = variantMap[vehicle._id] || 0;

                  return (
                    <th key={vehicle._id} className="min-w-56 p-4 align-top">
                      <div className="relative space-y-2.5">
                        <button
                          type="button"
                          onClick={() => removeCompare(vehicle._id)}
                          title="Bỏ xe này"
                          className="absolute right-0 top-0 rounded-full bg-slate-200/80 p-1 text-slate-600 hover:bg-red-100 hover:text-red-600"
                        >
                          <X size={14} />
                        </button>

                        <Link to={`/vehicles/${vehicle.slug}`} className="block aspect-[16/10] overflow-hidden rounded-xl bg-slate-100">
                          {cover ? (
                            <img src={cover} alt={vehicle.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-slate-400">
                              <Car size={40} />
                            </div>
                          )}
                        </Link>

                        <div>
                          <span className="text-xs font-medium text-blue-600">{vehicle.brand?.name}</span>
                          <Link
                            to={`/vehicles/${vehicle.slug}`}
                            className="block text-base font-bold text-slate-900 hover:text-blue-600"
                          >
                            {vehicle.name}
                          </Link>
                        </div>

                        {/* Chọn phiên bản nếu xe có từ 2 phiên bản trở lên */}
                        {vehicle.variants?.length > 1 && (
                          <select
                            value={selectedIdx}
                            onChange={(e) =>
                              setVariantMap((prev) => ({
                                ...prev,
                                [vehicle._id]: Number(e.target.value),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                          >
                            {vehicle.variants.map((vr, i) => (
                              <option key={vr._id || vr.name} value={i}>
                                {vr.name} – {formatPrice(vr.price)}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {visibleRows.map((row) => {
                const diff = isRowDifferent(row);
                return (
                  <tr key={row.label} className={diff ? 'bg-amber-50/70' : ''}>
                    <td className="p-4 font-medium text-slate-600">{row.label}</td>
                    {comparedVehicles.map((vehicle) => {
                      const vr = getSelectedVariant(vehicle);
                      return (
                        <td
                          key={vehicle._id}
                          className={`p-4 ${row.highlightClass || 'font-medium text-slate-900'}`}
                        >
                          {row.getValue(vehicle, vr)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}

              {/* Hàng nút hành động cuối bảng */}
              <tr className="bg-slate-50/70">
                <td className="p-4 font-medium text-slate-600">Hành động</td>
                {comparedVehicles.map((vehicle) => {
                  const vr = getSelectedVariant(vehicle);
                  return (
                    <td key={vehicle._id} className="p-4">
                      <div className="flex flex-col gap-2">
                        <Link
                          to={`/vehicles/${vehicle.slug}`}
                          className="rounded-lg border border-slate-300 bg-white py-2 text-center text-xs font-semibold text-slate-800 hover:border-blue-500 hover:text-blue-600"
                        >
                          Xem chi tiết
                        </Link>
                        {vehicle.stockStatus !== 'sold' && (
                          <Link
                            to={`/test-drive?vehicle=${encodeURIComponent(vehicle.slug)}&variant=${encodeURIComponent(vr.name || '')}`}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                          >
                            <CalendarCheck size={14} /> Đặt lịch lái thử
                          </Link>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default ComparePage;