import { useState } from 'react';
import { Link } from 'react-router';
import { Car, Fuel, Users, Settings2, Gauge, MapPin, Heart, Scale } from 'lucide-react';
import { useWishlist } from '../hooks/useWishlist.js';
import { useCompare } from '../context/CompareContext.jsx';
import { formatPrice, formatMileage } from '../utils/format.js';
import {
  BODY_TYPE_LABELS,
  FUEL_TYPE_LABELS,
  TRANSMISSION_SHORT_LABELS,
  STOCK_STATUS_LABELS,
} from '../constants/vehicleOptions.js';

const stockBadgeStyles = {
  deposited: 'bg-amber-500 text-white',
  sold: 'bg-slate-800 text-white',
};

function VehicleCard({ vehicle }) {
const { isFavorited, toggleWishlist, canShowWishlist } = useWishlist();
const { isInCompare, toggleCompare } = useCompare();
const favorited = isFavorited(vehicle._id);
const compared = isInCompare(vehicle._id);
  const [imageError, setImageError] = useState(false);

  const coverImage = vehicle.thumbnail || vehicle.images?.[0] || '';
  const showPlaceholder = !coverImage || imageError;

  const seats = vehicle.seatsList?.length ? [...vehicle.seatsList].sort((a, b) => a - b) : [];
  const seatsLabel =
    seats.length > 1 ? `${seats[0]}–${seats[seats.length - 1]} chỗ` : seats[0] ? `${seats[0]} chỗ` : '—';

  const fuelLabel =
    vehicle.fuelTypes?.map((f) => FUEL_TYPE_LABELS[f] || f).slice(0, 2).join('/') || '—';

  const transLabel =
    vehicle.transmissions?.map((t) => TRANSMISSION_SHORT_LABELS[t] || t).slice(0, 1).join('') || '—';

  const isSold = vehicle.stockStatus === 'sold';
  const showStockBadge = vehicle.stockStatus && vehicle.stockStatus !== 'available';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      {/* Ảnh xe */}
      <Link to={`/vehicles/${vehicle.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-slate-100">
        {showPlaceholder ? (
          <div className="flex h-full items-center justify-center text-slate-400">
            <Car size={64} strokeWidth={1.2} />
          </div>
        ) : (
          <img
            src={coverImage}
            alt={vehicle.name}
            onError={() => setImageError(true)}
            className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
              isSold ? 'grayscale-[40%]' : ''
            }`}
          />
        )}

        {/* Huy hiệu góc trái: Năm sản xuất hoặc số phiên bản */}
        <span className="absolute left-3 top-3 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {vehicle.variants?.length > 1 ? `${vehicle.variants.length} phiên bản` : `Đời ${vehicle.modelYear}`}
        </span>

        {/* Huy hiệu góc phải: Đã nhận cọc / Đã bán */}
        {showStockBadge && (
          <span
            className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow ${
              stockBadgeStyles[vehicle.stockStatus] || 'bg-slate-800 text-white'
            }`}
          >
            {STOCK_STATUS_LABELS[vehicle.stockStatus]}
          </span>
        )}
      </Link>

      {/* Thông tin */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-sm font-medium text-blue-600">{vehicle.brand?.name || 'Showroom'}</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
            {BODY_TYPE_LABELS[vehicle.bodyType] || vehicle.bodyType}
          </span>
        </div>

        <Link to={`/vehicles/${vehicle.slug}`} className="text-lg font-bold text-slate-900 hover:text-blue-600">
          {vehicle.name}
        </Link>

        <p className="mt-1 text-slate-600">
          Giá <span className="text-xl font-bold text-red-600">{formatPrice(vehicle.minPrice)}</span>
        </p>

        {/* Thông tin xe lướt: ODO + Biển số */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Gauge size={14} className="text-blue-600" />
            {vehicle.condition === 'new' ? 'Xe mới 100%' : formatMileage(vehicle.mileageKm)}
          </span>
          {vehicle.registrationCity && (
            <span className="inline-flex items-center gap-1">
              <MapPin size={14} className="text-blue-600" />
              Biển {vehicle.registrationCity}
            </span>
          )}
        </div>

            {/* Ảnh xe + Nút yêu thích */}
    <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
      <Link to={`/vehicles/${vehicle.slug}`} className="block h-full w-full">
        {/* giữ nguyên đoạn ảnh + 2 huy hiệu cũ bên trong Link */}
      </Link>

      {canShowWishlist && (
        <button
          type="button"
          onClick={() => toggleWishlist(vehicle._id)}
          title={favorited ? 'Bỏ yêu thích' : 'Lưu yêu thích'}
          className="absolute bottom-3 right-3 rounded-full bg-white/90 p-2 shadow transition hover:scale-110"
        >
          <Heart
            size={18}
            className={favorited ? 'fill-red-500 text-red-500' : 'text-slate-600'}
          />
        </button>
      )}
    </div>

        <ul className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
          <li className="flex items-center gap-1 truncate"><Users size={15} className="shrink-0" /> {seatsLabel}</li>
          <li className="flex items-center gap-1 truncate"><Fuel size={15} className="shrink-0" /> {fuelLabel}</li>
          <li className="flex items-center gap-1 truncate"><Settings2 size={15} className="shrink-0" /> {transLabel}</li>
        </ul>

              <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={() => toggleCompare(vehicle)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-semibold transition ${
            compared
              ? 'border-blue-600 bg-blue-50 text-blue-700'
              : 'border-slate-300 text-slate-700 hover:border-blue-500 hover:text-blue-600'
          }`}
        >
          <Scale size={15} /> {compared ? 'Đã chọn' : 'So sánh'}
        </button>
        <Link
          to={`/vehicles/${vehicle.slug}`}
          className="flex-1 rounded-lg bg-slate-900 py-2.5 text-center text-sm font-medium text-white transition hover:bg-blue-600"
        >
          Xem chi tiết
        </Link>
      </div>
      </div>
    </article>
  );
}

export default VehicleCard;