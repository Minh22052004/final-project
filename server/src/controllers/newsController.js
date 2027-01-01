import mongoose from 'mongoose';
import News from '../models/News.js';
import AppError from '../utils/AppError.js';

// @desc    Lấy danh sách tin tức / khuyến mãi
// @route   GET /api/news
// @access  Public
export const getNewsList = async (req, res) => {
  const { type, includeDrafts } = req.query;
  const filter = includeDrafts === 'true' ? {} : { isPublished: true };
  if (type === 'news' || type === 'promotion') {
    filter.type = type;
  }

  const articles = await News.find(filter)
    .populate('author', 'name')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: { articles, total: articles.length } });
};

// @desc    Lấy chi tiết 1 bài viết theo ID hoặc Slug
// @route   GET /api/news/:idOrSlug
// @access  Public
export const getNewsDetail = async (req, res) => {
  const { idOrSlug } = req.params;
  const query = mongoose.isValidObjectId(idOrSlug)
    ? { _id: idOrSlug }
    : { slug: idOrSlug.toLowerCase() };

  const article = await News.findOne(query).populate('author', 'name');
  if (!article) {
    throw new AppError('Không tìm thấy bài viết', 404);
  }

  res.json({ success: true, data: { article } });
};

// @desc    Tạo bài viết mới
// @route   POST /api/news
// @access  Private (news:manage)
export const createNews = async (req, res) => {
  const article = await News.create({
    ...req.body,
    author: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Đăng bài viết thành công',
    data: { article },
  });
};

// @desc    Cập nhật bài viết
// @route   PATCH /api/news/:id
// @access  Private (news:manage)
export const updateNews = async (req, res) => {
  const article = await News.findById(req.params.id);
  if (!article) {
    throw new AppError('Không tìm thấy bài viết', 404);
  }

  Object.assign(article, req.body);
  await article.save();

  res.json({
    success: true,
    message: 'Cập nhật bài viết thành công',
    data: { article },
  });
};

// @desc    Xóa bài viết
// @route   DELETE /api/news/:id
// @access  Private (news:manage)
export const deleteNews = async (req, res) => {
  const article = await News.findByIdAndDelete(req.params.id);
  if (!article) {
    throw new AppError('Không tìm thấy bài viết', 404);
  }
  res.json({ success: true, message: 'Đã xóa bài viết' });
};