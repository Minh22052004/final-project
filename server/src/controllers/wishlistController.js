import User from '../models/User.js';
import Vehicle from '../models/Vehicle.js';
import AppError from '../utils/AppError.js';

// @desc    Lấy danh sách xe yêu thích của chính khách hàng đang đăng nhập (Ownership 🔸)
// @route   GET /api/wishlist
// @access  Private (wishlist:manage -> customer)
export const getWishlist = async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    match: { isActive: true }, // Bỏ qua những xe đã bị ẩn
    populate: { path: 'brand', select: 'name slug logo' },
  });

  const vehicles = user?.wishlist || [];
  res.json({
    success: true,
    data: { vehicles, total: vehicles.length },
  });
};

// @desc    Thêm hoặc bỏ 1 xe khỏi danh sách yêu thích (Toggle)
// @route   POST /api/wishlist/:vehicleId/toggle
// @access  Private (wishlist:manage -> customer)
export const toggleWishlist = async (req, res) => {
  const { vehicleId } = req.params;

  const vehicleExists = await Vehicle.exists({ _id: vehicleId, isActive: true });
  if (!vehicleExists) {
    throw new AppError('Không tìm thấy mẫu xe', 404);
  }

  const user = await User.findById(req.user._id).select('wishlist');
  const alreadySaved = user.wishlist.some((id) => id.toString() === vehicleId);

  // Dùng $pull / $addToSet (toán tử nguyên tử của MongoDB) -> bấm đúp nhanh cũng không bị lưu trùng
  const updateOp = alreadySaved
    ? { $pull: { wishlist: vehicleId } }
    : { $addToSet: { wishlist: vehicleId } };

  const updated = await User.findByIdAndUpdate(req.user._id, updateOp, {
    returnDocument: 'after',
  }).select('wishlist');

  res.json({
    success: true,
    message: alreadySaved ? 'Đã bỏ khỏi danh sách yêu thích' : 'Đã lưu vào danh sách yêu thích',
    data: {
      isFavorited: !alreadySaved,
      wishlistIds: updated.wishlist.map((id) => id.toString()),
    },
  });
};