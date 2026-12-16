import { Link } from 'react-router';
import { ShieldAlert } from 'lucide-react';

function ForbiddenPage() {
  return (
    <section className="flex flex-col items-center justify-center gap-4 px-4 py-32 text-center">
      <ShieldAlert size={64} className="text-red-500" />
      <h1 className="text-5xl font-bold text-slate-900">403</h1>
      <p className="text-lg font-medium text-slate-700">Bạn không có quyền truy cập trang này</p>
      <p className="max-w-md text-sm text-slate-500">
        Tài khoản hiện tại không đủ quyền hạn theo phân quyền hệ thống. Vui lòng liên hệ quản trị viên nếu bạn cho rằng đây là nhầm lẫn.
      </p>
      <Link to="/" className="mt-2 rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white hover:bg-blue-700">
        Về trang chủ
      </Link>
    </section>
  );
}

export default ForbiddenPage;