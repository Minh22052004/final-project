import { Link } from 'react-router';
import { Heart, ArrowRight } from 'lucide-react';
import { useWishlist } from '../hooks/useWishlist.js';
import VehicleCard from '../components/VehicleCard.jsx';
import VehicleCardSkeleton from '../components/VehicleCardSkeleton.jsx';

function WishlistPage() {
  const { wishlistVehicles, isLoading } = useWishlist();

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-3xl font-bold text-slate-900">
            <Heart size={28} className="fill-red-500 text-red-500" /> Xe yêu thích của tôi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Lưu lại những chiếc xe bạn ưng ý để tiện theo dõi và so sánh trước khi đến salon.
          </p>
        </div>
        <Link to="/vehicles" className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline">
          Khám phá thêm xe <ArrowRight size={16} />
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => <VehicleCardSkeleton key={idx} />)}
        </div>
      ) : wishlistVehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <Heart size={48} className="mb-3 text-slate-300" />
          <h2 className="text-lg font-bold text-slate-900">Chưa có chiếc xe nào được lưu</h2>
          <p className="mt-1 text-sm text-slate-500">
            Bấm biểu tượng trái tim trên thẻ xe bất kỳ để thêm vào danh sách yêu thích nhé.
          </p>
          <Link
            to="/vehicles"
            className="mt-5 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Xem danh sách xe
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {wishlistVehicles.map((vehicle) => (
            <VehicleCard key={vehicle._id} vehicle={vehicle} />
          ))}
        </div>
      )}
    </section>
  );
}

export default WishlistPage;