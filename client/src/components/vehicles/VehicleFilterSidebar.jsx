import { RotateCcw } from 'lucide-react';
import {
  BODY_TYPES,
  FUEL_TYPES,
  TRANSMISSIONS,
  PRICE_RANGES,
  SEAT_OPTIONS,
  MILEAGE_RANGES
} from '../../constants/vehicleOptions.js';

function VehicleFilterSidebar({
  brands = [],
  filters,          // { brand: [], bodyType: [], seats: [], fuelType: [], transmission: [], minPrice, maxPrice }
  onToggleMulti,    // (key, value) => bật/tắt 1 lựa chọn trong danh sách nhiều chọn
  onSelectPrice,    // (min, max) => chọn hoặc bỏ chọn khoảng giá
  onSelectMaxMileage, // (max) => chọn hoặc bỏ chọn số km tối đa
  onClearAll,       // Xóa toàn bộ bộ lọc
  activeFilterCount,
}) {
  const pillClass = (active) =>
    `rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
      active
        ? 'border-blue-600 bg-blue-600 text-white'
        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400'
    }`;

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="font-bold text-slate-900">Bộ lọc tìm kiếm</h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
          >
            <RotateCcw size={13} /> Xóa lọc ({activeFilterCount})
          </button>
        )}
      </div>

      {/* 1. Hãng xe */}
      <div>
        <h3 className="mb-2.5 text-sm font-semibold text-slate-800">Hãng xe</h3>
        <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
          {brands.map((brand) => {
            const checked = filters.brand.includes(brand.slug);
            return (
              <label key={brand._id} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleMulti('brand', brand.slug)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                <span>{brand.name}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 2. Khoảng giá */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="mb-2.5 text-sm font-semibold text-slate-800">Khoảng giá</h3>
        <div className="grid grid-cols-1 gap-2">
          {PRICE_RANGES.map((range) => {
            const isSelected = filters.minPrice === range.min && filters.maxPrice === range.max;
            return (
              <button
                key={range.id}
                type="button"
                onClick={() => (isSelected ? onSelectPrice('', '') : onSelectPrice(range.min, range.max))}
                className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-700 hover:border-blue-400'
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Kiểu dáng */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="mb-2.5 text-sm font-semibold text-slate-800">Kiểu dáng</h3>
        <div className="flex flex-wrap gap-2">
          {BODY_TYPES.map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => onToggleMulti('bodyType', type.value)}
              className={pillClass(filters.bodyType.includes(type.value))}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Số chỗ ngồi */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="mb-2.5 text-sm font-semibold text-slate-800">Số chỗ ngồi</h3>
        <div className="flex flex-wrap gap-2">
          {SEAT_OPTIONS.map((seat) => {
            const strSeat = String(seat);
            return (
              <button
                key={seat}
                type="button"
                onClick={() => onToggleMulti('seats', strSeat)}
                className={pillClass(filters.seats.includes(strSeat))}
              >
                {seat} chỗ
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Nhiên liệu */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="mb-2.5 text-sm font-semibold text-slate-800">Nhiên liệu</h3>
        <div className="flex flex-wrap gap-2">
          {FUEL_TYPES.map((fuel) => (
            <button
              key={fuel.value}
              type="button"
              onClick={() => onToggleMulti('fuelType', fuel.value)}
              className={pillClass(filters.fuelType.includes(fuel.value))}
            >
              {fuel.label}
            </button>
          ))}
        </div>
      </div>

          {/* Số km tối đa (ODO) */}
    <div className="border-t border-slate-100 pt-4">
      <h3 className="mb-2.5 text-sm font-semibold text-slate-800">Số km đã đi (ODO)</h3>
      <div className="grid grid-cols-1 gap-2">
        {MILEAGE_RANGES.map((m) => {
          const active = filters.maxMileage === m.max;
          return (
            <button
              key={m.max}
              type="button"
              onClick={() => onSelectMaxMileage(active ? '' : m.max)}
              className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${
                active
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 text-slate-700 hover:border-blue-400'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>
    </div>

      {/* 6. Hộp số */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="mb-2.5 text-sm font-semibold text-slate-800">Hộp số</h3>
        <div className="flex flex-wrap gap-2">
          {TRANSMISSIONS.map((trans) => (
            <button
              key={trans.value}
              type="button"
              onClick={() => onToggleMulti('transmission', trans.value)}
              className={pillClass(filters.transmission.includes(trans.value))}
            >
              {trans.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default VehicleFilterSidebar;