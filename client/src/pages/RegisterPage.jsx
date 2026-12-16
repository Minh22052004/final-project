import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { UserPlus, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

function RegisterPage() {
  const { register: registerAccount } = useAuth(); // Đổi tên để không trùng với register() của react-hook-form
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  // Theo dõi giá trị ô mật khẩu để đối chiếu với ô "Xác nhận mật khẩu"
  const passwordValue = watch('password');

  const onSubmit = async (data) => {
    setServerError('');
    try {
      await registerAccount({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone?.trim() || '',
      });
      navigate('/', { replace: true });
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors?.length) {
        setServerError(apiErrors.map((e) => e.message).join(' · '));
      } else {
        setServerError(err.response?.data?.message || 'Đăng ký thất bại, vui lòng thử lại');
      }
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <UserPlus size={24} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Tạo tài khoản</h1>
          <p className="mt-1 text-sm text-slate-500">Đăng ký để đặt lịch lái thử và lưu xe yêu thích</p>
        </div>

        {serverError && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} className="shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">
              Họ và tên *
            </label>
            <input
              id="name"
              type="text"
              placeholder="Nguyễn Văn A"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              {...register('name', {
                required: 'Vui lòng nhập họ tên',
                minLength: { value: 2, message: 'Họ tên tối thiểu 2 ký tự' },
              })}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
              Email *
            </label>
            <input
              id="email"
              type="email"
              placeholder="ban@example.com"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              {...register('email', {
                required: 'Vui lòng nhập email',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Email không hợp lệ',
                },
              })}
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="phone" className="mb-1 block text-sm font-medium text-slate-700">
              Số điện thoại (tùy chọn)
            </label>
            <input
              id="phone"
              type="tel"
              placeholder="0912345678"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              {...register('phone', {
                validate: (val) =>
                  !val || /^(0|\+84)\d{9}$/.test(val.trim()) || 'Số điện thoại không hợp lệ (VD: 0912345678)',
              })}
            />
            {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
              Mật khẩu *
            </label>
            <input
              id="password"
              type="password"
              placeholder="Ít nhất 8 ký tự, gồm chữ và số"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              {...register('password', {
                required: 'Vui lòng nhập mật khẩu',
                minLength: { value: 8, message: 'Mật khẩu tối thiểu 8 ký tự' },
                validate: {
                  hasLetter: (v) => /[A-Za-z]/.test(v) || 'Phải chứa ít nhất 1 chữ cái',
                  hasNumber: (v) => /\d/.test(v) || 'Phải chứa ít nhất 1 chữ số',
                },
              })}
            />
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="mb-1 block text-sm font-medium text-slate-700">
              Xác nhận mật khẩu *
            </label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="Nhập lại mật khẩu"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              {...register('confirmPassword', {
                required: 'Vui lòng nhập lại mật khẩu',
                validate: (val) => val === passwordValue || 'Mật khẩu xác nhận không khớp',
              })}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Đang tạo tài khoản...' : 'Đăng ký'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-semibold text-blue-600 hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </section>
  );
}

export default RegisterPage;