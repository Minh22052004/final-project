import { v2 as cloudinary } from 'cloudinary';

// Nạp cấu hình từ .env (dotenv/config đã chạy ở server.js)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Đẩy 1 file ảnh dạng Buffer (trong RAM) lên Cloudinary, tự nén và giới hạn chiều ngang 1600px
export const uploadBufferToCloudinary = (buffer, folder = 'car-showroom/vehicles') =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1600, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });

// Xóa ảnh trên Cloudinary khi không dùng nữa
export const deleteFromCloudinary = (publicId) => cloudinary.uploader.destroy(publicId);