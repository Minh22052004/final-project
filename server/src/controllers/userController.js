import User from '../models/User.js';

// @desc    Lấy danh sách người dùng
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }); // Mới nhất lên đầu
  res.json({ success: true, data: { users, total: users.length } });
};