import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

const newsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Vui lòng nhập tiêu đề'],
      trim: true,
      maxlength: 150,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    summary: {
      type: String,
      required: [true, 'Vui lòng nhập tóm tắt ngắn'],
      trim: true,
      maxlength: 300,
    },
    content: {
      type: String,
      required: [true, 'Vui lòng nhập nội dung bài viết'],
      trim: true,
    },
    thumbnail: {
      type: String,
      default: '',
    },
    type: {
      type: String,
      enum: ['news', 'promotion'], // news: tin tức / cẩm nang | promotion: khuyến mãi
      default: 'news',
    },
    startDate: {
      type: Date,
      default: null, // Tùy chọn: ngày bắt đầu khuyến mãi
    },
    endDate: {
      type: Date,
      default: null, // Tùy chọn: ngày kết thúc khuyến mãi
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true },
);

newsSchema.pre('validate', async function () {
  if (this.title && (!this.slug || this.isModified('title'))) {
    const baseSlug = slugify(this.title);
    const exists = await this.constructor.exists({ slug: baseSlug, _id: { $ne: this._id } });
    this.slug = exists ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;
  }
});

const News = mongoose.model('News', newsSchema);

export default News;