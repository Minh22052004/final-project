import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Search, SlidersHorizontal, X, Car } from 'lucide-react';
import VehicleCard from '../components/VehicleCard.jsx';
import VehicleCardSkeleton from '../components/VehicleCardSkeleton.jsx';
import VehicleFilterSidebar from '../components/vehicles/VehicleFilterSidebar.jsx';
import Pagination from '../components/Pagination.jsx';
import { SORT_CHOICES } from '../constants/vehicleOptions.js';
import { getBrands, getVehiclesPage } from '../services/vehicleService.js';

const PAGE_LIMIT = 9;

// Tách tham số nhiều lựa chọn trên URL: "toyota,mazda" -> ['toyota', 'mazda']
const splitParam = (val) => (val ? val.split(',').filter(Boolean) : []);

function VehiclesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  // Đọc toàn bộ bộ lọc trực tiếp từ URL (Single Source of Truth)
  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const filters = {
    brand: splitParam(searchParams.get('brand')),
    bodyType: splitParam(searchParams.get('bodyType')),
    seats: splitParam(searchParams.get('seats')),
    fuelType: splitParam(searchParams.get('fuelType')),
    transmission: splitParam(searchParams.get('transmission')),
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    maxMileage: searchParams.get('maxMileage') || ''
  };

  // Trạng thái ô nhập tìm kiếm (chỉ đẩy lên URL khi bấm Tìm / Enter để tránh gọi API từng ký tự)
  const [searchInput, setSearchInput] = useState(q);

  // Tạo object query gửi lên Backend
  const apiParams = {
    page,
    limit: PAGE_LIMIT,
    sort,
    ...(q && { q }),
    ...(filters.brand.length && { brand: filters.brand.join(',') }),
    ...(filters.bodyType.length && { bodyType: filters.bodyType.join(',') }),
    ...(filters.seats.length && { seats: filters.seats.join(',') }),
    ...(filters.fuelType.length && { fuelType: filters.fuelType.join(',') }),
    ...(filters.transmission.length && { transmission: filters.transmission.join(',') }),
    ...(filters.minPrice && { minPrice: filters.minPrice }),
    ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
    ...(filters.maxMileage && { maxMileage: filters.maxMileage })
  };

  // Lấy danh sách hãng xe (cache 5 phút vì ít thay đổi)
  const { data: brands = [] } = useQuery({
    queryKey: ['brands'],
    queryFn: () => getBrands(false),
    staleTime: 5 * 60 * 1000,
  });

  // Lấy danh sách xe theo bộ lọc hiện tại; keepPreviousData giúp chuyển trang không bị chớp trắng
  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: ['vehicles', apiParams],
    queryFn: () => getVehiclesPage(apiParams),
    placeholderData: keepPreviousData,
  });

  const vehicles = data?.vehicles || [];
  const pagination = data?.pagination || { page: 1, total: 0, totalPages: 0 };

  // Đếm tổng số điều kiện đang lọc
  const activeFilterCount =
    filters.brand.length +
    filters.bodyType.length +
    filters.seats.length +
    filters.fuelType.length +
    filters.transmission.length +
    (filters.maxMileage ? 1 : 0) +
    (filters.minPrice || filters.maxPrice ? 1 : 0) +
    (q ? 1 : 0);

  // Helper cập nhật URL và tự động đưa về trang 1
  const updateParams = (mutator) => {
    const next = new URLSearchParams(searchParams);
    mutator(next);
    next.set('page', '1');
    setSearchParams(next);
  };

  const handleToggleMulti = (key, value) => {
    updateParams((next) => {
      const current = splitParam(next.get(key));
      const updated = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];

      if (updated.length > 0) next.set(key, updated.join(','));
      else next.delete(key);
    });
  };

  const handleSelectPrice = (min, max) => {
    updateParams((next) => {
      if (min) next.set('minPrice', min);
      else next.delete('minPrice');

      if (max) next.set('maxPrice', max);
      else next.delete('maxPrice');
    });
  };

  const handleSelectMaxMileage = (val) => {
  updateParams((next) => {
    if (val) next.set('maxMileage', val);
    else next.delete('maxMileage');
  });
};

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams((next) => {
      const trimmed = searchInput.trim();
      if (trimmed) next.set('q', trimmed);
      else next.delete('q');
    });
  };

  const handleClearSearch = () => {
    setSearchInput('');
    updateParams((next) => next.delete('q'));
  };

  const handleSortChange = (newSort) => {
    updateParams((next) => {
      if (newSort === 'newest') next.delete('sort');
      else next.set('sort', newSort);
    });
  };

  const handleClearAll = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const handlePageChange = (newPage) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(newPage));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      {/* Tiêu đề & Thanh tìm kiếm + sắp xếp */}
      <div className="mb-8 space-y-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Danh sách xe</h1>
          <p className="mt-1 text-sm text-slate-500">
            Khám phá và lọc các mẫu xe phù hợp nhất với nhu cầu và ngân sách của bạn.
          </p>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Ô tìm kiếm */}
          <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2 md:max-w-lg">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm tên xe, hãng xe, trang bị (VD: Mazda, Hybrid, ADAS)..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-9 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Xóa từ khóa"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Tìm
            </button>
          </form>

          {/* Nút bật bộ lọc (mobile) + Đếm kết quả + Sắp xếp */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowMobileFilter((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 lg:hidden"
            >
              <SlidersHorizontal size={16} />
              Bộ lọc {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </button>

            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">
                {isFetching && !isLoading ? 'Đang cập nhật...' : `Tìm thấy ${pagination.total} xe`}
              </span>
              <select
                value={sort}
                onChange={(e) => handleSortChange(e.target.value)}
                aria-label="Sắp xếp"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
              >
                {SORT_CHOICES.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Bố cục 2 cột: Sidebar lọc (trái) + Lưới xe (phải) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className={`${showMobileFilter ? 'block' : 'hidden'} lg:col-span-3 lg:block`}>
          <VehicleFilterSidebar
            brands={brands}
            filters={filters}
            onToggleMulti={handleToggleMulti}
            onSelectPrice={handleSelectPrice}
            onClearAll={handleClearAll}
            activeFilterCount={activeFilterCount}
            onSelectMaxMileage={handleSelectMaxMileage}
          />
        </aside>

        <div className="lg:col-span-9">
          {isError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
              Không thể tải danh sách xe. Vui lòng thử lại sau.
            </div>
          ) : isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <VehicleCardSkeleton key={idx} />
              ))}
            </div>
          ) : vehicles.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
              <Car size={48} className="mb-3 text-slate-300" />
              <h3 className="text-lg font-bold text-slate-900">Không tìm thấy mẫu xe phù hợp</h3>
              <p className="mt-1 text-sm text-slate-500">
                Thử nới rộng khoảng giá hoặc xóa bớt điều kiện lọc nhé.
              </p>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Xóa toàn bộ bộ lọc
                </button>
              )}
            </div>
          ) : (
            <>
              <div className={`grid gap-6 sm:grid-cols-2 xl:grid-cols-3 transition-opacity ${isFetching ? 'opacity-60' : 'opacity-100'}`}>
                {vehicles.map((vehicle) => (
                  <VehicleCard key={vehicle._id} vehicle={vehicle} />
                ))}
              </div>

              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default VehiclesPage;