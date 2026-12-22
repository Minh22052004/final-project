import { useState } from 'react';
import { Link } from 'react-router';
import { Car, Fuel, Users, Settings2 } from 'lucide-react';
import { formatPrice } from '../utils/format.js';
import {
  BODY_TYPE_LABELS,
  FUEL_TYPE_LABELS,
  TRANSMISSION_SHORT_LABELS,
} from '../constants/vehicleOptions.js';

function VehicleCard({ vehicle }) {
  const [imageError, setImageError] = useState(false);

  // Ưu tiên ảnh đại diện, nếu chưa có thì lấy ảnh đầu tiên trong thư viện
  const coverImage = vehicle.thumbnail || vehicle.images?.[0] || '';
  const showPlaceholder = !coverImage || imageError;

  // Định dạng thông số tóm tắt từ mảng tổng hợp (VD: [5, 7] -> "5–7 chỗ")
  const seats = vehicle.seatsList?.length ? [...vehicle.seatsList].sort((a, b) => a - b) : [];
  const seatsLabel =
    seats.length > 1 ? `${seats[0]}–${seats[seats.length - 1]} chỗ` : seats[0] ? `${seats[0]} chỗ` : '—';

  const fuelLabel =
    vehicle.fuelTypes?.map((f) => FUEL_TYPE_LABELS[f] || f).slice(0, 2).join('/') || '—';

  const transLabel =
    vehicle.transmissions?.map((t) => TRANSMISSION_SHORT_LABELS[t] || t).slice(0, 1).join('') || '—';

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
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        )}
        {vehicle.variants?.length > 1 && (
          <span className="absolute left-3 top-3 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {vehicle.variants.length} phiên bản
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
          Giá từ <span className="text-xl font-bold text-red-600">{formatPrice(vehicle.minPrice)}</span>
        </p>

        <ul className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
          <li className="flex items-center gap-1 truncate"><Users size={15} className="shrink-0" /> {seatsLabel}</li>
          <li className="flex items-center gap-1 truncate"><Fuel size={15} className="shrink-0" /> {fuelLabel}</li>
          <li className="flex items-center gap-1 truncate"><Settings2 size={15} className="shrink-0" /> {transLabel}</li>
        </ul>

        <Link
          to={`/vehicles/${vehicle.slug}`}
          className="mt-5 block rounded-lg bg-slate-900 py-2.5 text-center text-sm font-medium text-white transition hover:bg-blue-600"
        >
          Xem chi tiết
        </Link>
      </div>
    </article>
  );
}

export default VehicleCard;