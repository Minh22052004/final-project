import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

const showroomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vui lòng nhập tên showroom'],
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    address: {
      type: String,
      required: [true, 'Vui lòng nhập địa chỉ showroom'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'Vui lòng nhập tỉnh/thành phố'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Vui lòng nhập số điện thoại'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      default: '',
    },
    openingHours: {
      type: String,
      trim: true,
      default: '08:00 - 18:00 (Thứ 2 – Chủ nhật)',
    },
    // Tọa độ GPS để ghim lên bản đồ Leaflet và tạo link chỉ đường Google Maps
    location: {
      lat: {
        type: Number,
        required: [true, 'Vui lòng nhập vĩ độ (lat)'],
        min: -90,
        max: 90,
      },
      lng: {
        type: Number,
        required: [true, 'Vui lòng nhập kinh độ (lng)'],
        min: -180,
        max: 180,
      },
    },
    image: {
      type: String,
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
  { timestamps: true },
);

showroomSchema.pre('validate', async function () {
  if (this.name && (!this.slug || this.isModified('name'))) {
    const baseSlug = slugify(this.name);
    const exists = await this.constructor.exists({ slug: baseSlug, _id: { $ne: this._id } });
    this.slug = exists ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;
  }
});

const Showroom = mongoose.model('Showroom', showroomSchema);

export default Showroom;