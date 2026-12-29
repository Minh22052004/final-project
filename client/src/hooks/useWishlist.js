import { useNavigate } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext.jsx';
import { getWishlist, toggleWishlistApi } from '../services/wishlistService.js';

export function useWishlist() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const isCustomer = user?.role === 'customer';

  // Chỉ gọi API lấy wishlist khi đã đăng nhập bằng vai trò customer
  const { data: wishlistVehicles = [], isLoading } = useQuery({
    queryKey: ['wishlist', user?._id],
    queryFn: getWishlist,
    enabled: isCustomer,
  });

  const wishlistIds = wishlistVehicles.map((v) => v._id);

  const mutation = useMutation({
    mutationFn: toggleWishlistApi,
    onSuccess: () => {
      // Đánh dấu cache cũ -> TanStack Query tự tải lại danh sách mới cho toàn ứng dụng
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  const isFavorited = (vehicleId) => wishlistIds.includes(vehicleId);

  const toggleWishlist = (vehicleId) => {
    if (!user) {
      navigate('/login'); // Khách chưa đăng nhập -> mời đăng nhập để lưu xe
      return;
    }
    if (!isCustomer) return; // Admin/Sales không dùng wishlist theo Permission Matrix
    mutation.mutate(vehicleId);
  };

  return {
    wishlistVehicles,
    wishlistCount: wishlistVehicles.length,
    isLoading,
    isFavorited,
    toggleWishlist,
    isToggling: mutation.isPending,
    // Hiển thị nút trái tim cho Khách vãng lai (bấm để đăng nhập) và Khách hàng
    canShowWishlist: !user || isCustomer,
  };
}