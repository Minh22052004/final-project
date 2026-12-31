import { useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Phone, Clock, Navigation, CalendarCheck } from 'lucide-react';
import ShowroomMap from '../components/ShowroomMap.jsx';
import { getShowrooms } from '../services/showroomService.js';

function ShowroomsPage() {
  const [selectedId, setSelectedId] = useState(null);

  const { data: showrooms = [], isLoading, isError } = useQuery({
    queryKey: ['showrooms'],
    queryFn: () => getShowrooms(false),
  });

  const activeId = selectedId || showrooms[0]?._id || null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Hệ thống Showroom</h1>
        <p className="mt-1 text-sm text-slate-500">
          Ghé thăm trực tiếp showroom của chúng tôi để xem xe, kiểm tra thực tế và lái thử miễn phí.
        </p>
      </div>

      {isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          Không thể tải danh sách showroom. Vui lòng thử lại sau.
        </div>
      ) : isLoading ? (
        <p className="py-12 text-center text-slate-500">Đang tải bản đồ và danh sách showroom...</p>
      ) : showrooms.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Thông tin showroom đang được cập nhật.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Cột trái: Danh sách chi nhánh */}
          <div className="space-y-4 lg:col-span-5">
            {showrooms.map((s) => {
              const isSelected = s._id === activeId;
              const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${s.location?.lat},${s.location?.lng}`;

              return (
                <article
                  key={s._id}
                  onClick={() => setSelectedId(s._id)}
                  className={`cursor-pointer overflow-hidden rounded-2xl border bg-white transition ${
                    isSelected
                      ? 'border-blue-600 shadow-md ring-2 ring-blue-100'
                      : 'border-slate-200 hover:border-blue-300'
                  }`}
                >
                  {s.image && (
                    <div className="aspect-[16/8] overflow-hidden bg-slate-100">
                      <img src={s.image} alt={s.name} className="h-full w-full object-cover" />
                    </div>
                  )}

                  <div className="space-y-3 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-lg font-bold text-slate-900">{s.name}</h2>
                      <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                        {s.city}
                      </span>
                    </div>

                    <ul className="space-y-2 text-sm text-slate-600">
                      <li className="flex items-start gap-2">
                        <MapPin size={16} className="mt-0.5 shrink-0 text-blue-600" />
                        <span>{s.address}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Phone size={16} className="shrink-0 text-blue-600" />
                        <a
                          href={`tel:${s.phone.replace(/\s+/g, '')}`}
                          onClick={(e) => e.stopPropagation()}
                          className="font-semibold text-slate-900 hover:text-blue-600"
                        >
                          {s.phone}
                        </a>
                      </li>
                      <li className="flex items-center gap-2">
                        <Clock size={16} className="shrink-0 text-blue-600" />
                        <span>{s.openingHours}</span>
                      </li>
                    </ul>

                    <div className="flex flex-wrap gap-2 pt-2">
                      <a
                        href={gmapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <Navigation size={14} /> Chỉ đường Google Maps
                      </a>
                      <Link
                        to={`/test-drive?showroom=${s._id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-800 hover:border-blue-500 hover:text-blue-600"
                      >
                        <CalendarCheck size={14} /> Đặt lịch xem xe
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Cột phải: Bản đồ Leaflet tương tác */}
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-24">
              <ShowroomMap
                showrooms={showrooms}
                selectedId={activeId}
                onSelect={setSelectedId}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ShowroomsPage;