import { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { uploadImages } from '../../services/vehicleService.js';

function ImageUploader({
  images = [],       // Mảng URL ảnh hiện có: ['https://...']
  onChange,          // Hàm gọi lại khi danh sách ảnh thay đổi
  multiple = true,   // true = nhiều ảnh, false = chỉ 1 ảnh (ghi đè ảnh cũ)
  folder = 'vehicles',
  label = 'Tải ảnh lên',
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileSelect = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError('');
    try {
      const uploaded = await uploadImages(files, folder);
      const urls = uploaded.map((item) => item.url);
      onChange(multiple ? [...images, ...urls] : [urls[0]]);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload ảnh thất bại');
    } finally {
      setUploading(false);
      // Reset input để lần sau chọn lại cùng tên file vẫn kích hoạt onChange
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = (indexToRemove) => {
    onChange(images.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          onChange={handleFileSelect}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-60"
        >
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          {uploading ? 'Đang tải lên Cloudinary...' : label}
        </button>
        <span className="text-xs text-slate-500">JPG, PNG, WEBP · tối đa 5MB/ảnh</span>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {images.length > 0 && (
        <div className="flex flex-wrap gap-3 pt-1">
          {images.map((url, idx) => (
            <div key={`${url}-${idx}`} className="group relative h-20 w-28 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              <img src={url} alt={`Ảnh ${idx + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                title="Xóa ảnh"
                className="absolute right-1 top-1 rounded-full bg-slate-900/75 p-1 text-white hover:bg-red-600"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ImageUploader;