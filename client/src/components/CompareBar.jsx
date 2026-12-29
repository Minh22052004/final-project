import { Link, useLocation } from 'react-router';
import { Scale, X, ArrowRight } from 'lucide-react';
import { useCompare } from '../context/CompareContext.jsx';

function CompareBar() {
  const { compareItems, maxCompare, notice, clearNotice, removeCompare, clearCompare } = useCompare();
  const location = useLocation();

  // Ẩn thanh nổi khi chưa chọn xe nào HOẶC đang ở sẵn trang /compare
  if (compareItems.length === 0 || location.pathname === '/compare') {
    return null;
  }

  return (
    <div className="sticky bottom-0 z-40 border-t-2 border-blue-600 bg-white/95 shadow-lg backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
            <Scale size={18} className="text-blue-600" />
            So sánh ({compareItems.length}/{maxCompare}):
          </span>

          {compareItems.map((item) => (
            <span
              key={item._id}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800"
            >
              {item.name}
              <button
                type="button"
                onClick={() => removeCompare(item._id)}
                aria-label={`Bỏ ${item.name}`}
                className="text-slate-400 hover:text-red-600"
              >
                <X size={13} />
              </button>
            </span>
          ))}

          {notice && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
              {notice}
              <button type="button" onClick={clearNotice} className="underline">Đóng</button>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            Xóa hết
          </button>
          <Link
            to="/compare"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {compareItems.length < 2 ? 'Xem bảng so sánh' : 'So sánh ngay'} <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default CompareBar;