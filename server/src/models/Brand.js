import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

const brandSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vui lòng nhập tên hãng xe'],
      unique: true,
      trim: true,
      maxlength: 50,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    logo: {
      type: String,
      default: '', // URL ảnh logo trên Cloudinary
    },
    country: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

// Tự sinh slug từ name trước khi kiểm tra hợp lệ (validate)
brandSchema.pre('validate', async function () {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = slugify(this.name);
  }
});

const Brand = mongoose.model('Brand', brandSchema);

export default Brand;