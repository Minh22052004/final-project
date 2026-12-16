import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import api, { setAccessToken } from '../services/api.js';

const roleLabels = {
  customer: 'Khách hàng',
  sales: 'Nhân viên Sales',
  admin: 'Quản trị viên',
};

function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });

  // Form 1: Cập nhật thông tin
  const {
    register: regProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isSubmitting: savingProfile },
  } = useForm({
    defaultValues: { name: user?.name || '', phone: user?.phone || '' },
  });

  // Form 2: Đổi mật khẩu
  const {
    register: regPw,
    handleSubmit: handlePwSubmit,
    reset: resetPwForm,
    watch: watchPw,
    formState: { errors: pwErrors, isSubmitting: savingPw },
  } = useForm();

  const onUpdateProfile = async (data) => {
    setProfileMsg({ type: '', text: '' });
    try {
      const res = await api.patch('/auth/me', {
        name: data.name,
        phone: data.phone?.trim() || '',
      });
      updateUser(res.data.data.user);
      setProfileMsg({ type: 'success', text: 'Đã cập nhật thông tin cá nhân.' });
    } catch (err) {
      setProfileMsg({
        type: 'error',
        text: err.response?.data?.message || 'Cập nhật thất bại',
      });
    }
  };

  const onChangePassword = async (data) => {
    setPwMsg({ type: '', text: '' });
    try {
      const res = await api.patch('/auth/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      // Cập nhật accessToken mới do server vừa trả về sau khi tăng tokenVersion
      setAccessToken(res.data.data.accessToken);
      resetPwForm();
      setPwMsg({ type: 'success', text: 'Đổi mật khẩu thành công!' });
    } catch (err) {
      setPwMsg({
        type: 'error',
        text: err.response?.data?.message || 'Đổi mật khẩu thất bại',
      });
    }
  };

  const renderAlert = (msg) => {
    if (!msg.text) return null;
    const isOk = msg.type === 'success';
    return (
      <div
        className={`mb-4 flex items-center gap-2 rounded-lg px-4 py-3 text-sm ${
          isOk ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}
      >
        {isOk ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
        <span>{msg.text}</span>
      </div>
    );
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Hồ sơ cá nhân</h1>
          <p className="mt-1 text-slate-500">Quản lý thông tin tài khoản và bảo mật của bạn</p>
        </div>
        <span className="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-semibold text-blue-700">
          Vai trò: {roleLabels[user?.role] || user?.role}
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Cột 1: Thông tin cá nhân */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
            <User size={20} className="text-blue-600" /> Thông tin cơ bản
          </h2>
          {renderAlert(profileMsg)}

          <form onSubmit={handleProfileSubmit(onUpdateProfile)} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Họ và tên</label>
              <input
                type="text"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                {...regProfile('name', {
                  required: 'Vui lòng nhập họ tên',
                  minLength: { value: 2, message: 'Tối thiểu 2 ký tự' },
                })}
              />
              {profileErrors.name && (
                <p className="mt-1 text-xs text-red-600">{profileErrors.name.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Số điện thoại</label>
              <input
                type="tel"
                placeholder="0912345678"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                {...regProfile('phone', {
                  validate: (val) =>
                    !val || /^(0|\+84)\d{9}$/.test(val.trim()) || 'Số điện thoại không hợp lệ',
                })}
              />
              {profileErrors.phone && (
                <p className="mt-1 text-xs text-red-600">{profileErrors.phone.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {savingProfile ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </form>
        </div>

        {/* Cột 2: Đổi mật khẩu */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
            <KeyRound size={20} className="text-blue-600" /> Đổi mật khẩu
          </h2>
          {renderAlert(pwMsg)}

          <form onSubmit={handlePwSubmit(onChangePassword)} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Mật khẩu hiện tại</label>
              <input
                type="password"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                {...regPw('currentPassword', { required: 'Vui lòng nhập mật khẩu hiện tại' })}
              />
              {pwErrors.currentPassword && (
                <p className="mt-1 text-xs text-red-600">{pwErrors.currentPassword.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Mật khẩu mới</label>
              <input
                type="password"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                {...regPw('newPassword', {
                  required: 'Vui lòng nhập mật khẩu mới',
                  minLength: { value: 8, message: 'Tối thiểu 8 ký tự' },
                  validate: {
                    hasLetter: (v) => /[A-Za-z]/.test(v) || 'Phải có ít nhất 1 chữ cái',
                    hasNumber: (v) => /\d/.test(v) || 'Phải có ít nhất 1 chữ số',
                  },
                })}
              />
              {pwErrors.newPassword && (
                <p className="mt-1 text-xs text-red-600">{pwErrors.newPassword.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Xác nhận mật khẩu mới</label>
              <input
                type="password"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                {...regPw('confirmNewPassword', {
                  required: 'Vui lòng xác nhận mật khẩu mới',
                  validate: (val) => val === watchPw('newPassword') || 'Mật khẩu không khớp',
                })}
              />
              {pwErrors.confirmNewPassword && (
                <p className="mt-1 text-xs text-red-600">{pwErrors.confirmNewPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingPw}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-60"
            >
              {savingPw ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default ProfilePage;