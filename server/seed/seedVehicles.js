import 'dotenv/config';
import mongoose from 'mongoose';
import Brand from '../src/models/Brand.js';
import Vehicle from '../src/models/Vehicle.js';
import { slugify } from '../src/utils/slugify.js';

const brandsData = [
  { name: 'Toyota', country: 'Nhật Bản', description: 'Bền bỉ, tiết kiệm nhiên liệu và giữ giá hàng đầu.' },
  { name: 'Mazda', country: 'Nhật Bản', description: 'Thiết kế KODO tinh tế, vận hành thể thao.' },
  { name: 'Mitsubishi', country: 'Nhật Bản', description: 'Thực dụng, bền bỉ, phù hợp gia đình Việt.' },
  { name: 'Kia', country: 'Hàn Quốc', description: 'Thiết kế trẻ trung, trang bị tiện nghi phong phú.' },
  { name: 'Ford', country: 'Mỹ', description: 'Khung gầm chắc chắn, dẫn đầu phân khúc bán tải và SUV.' },
  { name: 'VinFast', country: 'Việt Nam', description: 'Thương hiệu xe điện thông minh của người Việt.' },
  { name: 'Honda', country: 'Nhật Bản', description: 'Cảm giác lái thể thao, trang bị gói an toàn Honda Sensing.' },
  { name: 'Hyundai', country: 'Hàn Quốc', description: 'Đa dạng phân khúc, nhiều công nghệ hiện đại.' },
];

const vehiclesData = [
  {
    name: 'Toyota Vios',
    brandName: 'Toyota',
    modelYear: 2026,
    bodyType: 'sedan',
    origin: 'ckd',
    isFeatured: true,
    description: 'Mẫu sedan hạng B bền bỉ, tiết kiệm nhiên liệu và chi phí bảo dưỡng thấp, phù hợp mua xe lần đầu hoặc chạy dịch vụ.',
    highlights: ['Tiết kiệm nhiên liệu 5.8L/100km', '7 túi khí trên bản G', 'Toyota Safety Sense'],
    thumbnail: '/images/cars/vios.jpg',
    colors: [
      { name: 'Trắng ngọc trai', hexCode: '#F8FAFC', images: ['/images/cars/vios.jpg'] },
      { name: 'Đen', hexCode: '#111827', images: [] },
      { name: 'Đỏ', hexCode: '#B91C1C', images: [] },
    ],
    variants: [
      { name: '1.5E MT', price: 458000000, seats: 5, fuelType: 'gasoline', transmission: 'manual', engine: '1.5L Dual VVT-i', horsepower: 106, fuelConsumption: 5.9, groundClearance: 133, airbags: 3, hasAdas: false },
      { name: '1.5E CVT', price: 488000000, seats: 5, fuelType: 'gasoline', transmission: 'cvt', engine: '1.5L Dual VVT-i', horsepower: 106, fuelConsumption: 5.8, groundClearance: 133, airbags: 3, hasAdas: false },
      { name: '1.5G CVT', price: 545000000, seats: 5, fuelType: 'gasoline', transmission: 'cvt', engine: '1.5L Dual VVT-i', horsepower: 106, fuelConsumption: 5.8, groundClearance: 133, airbags: 7, hasAdas: true },
    ],
  },
  {
    name: 'Toyota Corolla Cross',
    brandName: 'Toyota',
    modelYear: 2026,
    bodyType: 'suv',
    origin: 'cbu',
    isFeatured: false,
    description: 'SUV đô thị 5 chỗ rộng rãi, có tùy chọn động cơ Hybrid cực kỳ tiết kiệm nhiên liệu khi đi phố.',
    highlights: ['Tùy chọn Hybrid 3.7L/100km', 'Toyota Safety Sense đầy đủ', 'Kính trần toàn cảnh'],
    thumbnail: '',
    colors: [
      { name: 'Trắng ngọc trai', hexCode: '#F8FAFC', images: [] },
      { name: 'Xám ánh bạc', hexCode: '#64748B', images: [] },
      { name: 'Đen', hexCode: '#111827', images: [] },
    ],
    variants: [
      { name: '1.8V Xăng', price: 820000000, seats: 5, fuelType: 'gasoline', transmission: 'cvt', engine: '1.8L 4 xi-lanh', horsepower: 138, fuelConsumption: 7.5, groundClearance: 161, airbags: 7, hasAdas: true },
      { name: '1.8HEV Hybrid', price: 905000000, seats: 5, fuelType: 'hybrid', transmission: 'cvt', engine: '1.8L Hybrid', horsepower: 122, fuelConsumption: 3.7, groundClearance: 161, airbags: 7, hasAdas: true },
    ],
  },
  {
    name: 'Mazda CX-5',
    brandName: 'Mazda',
    modelYear: 2026,
    bodyType: 'suv',
    origin: 'ckd',
    isFeatured: true,
    description: 'SUV hạng C gầm cao 200mm bán chạy hàng đầu, không gian rộng rãi, thiết kế sang trọng phù hợp cả gia đình đi phố và đi tỉnh.',
    highlights: ['Khoảng sáng gầm cao 200mm', 'Gói an toàn i-Activsense', 'Loa Bose 10 loa (bản Premium)'],
    thumbnail: '/images/cars/cx5.jpg',
    colors: [
      { name: 'Đỏ pha lê', hexCode: '#B91C1C', images: ['/images/cars/cx5.jpg'] },
      { name: 'Trắng', hexCode: '#F8FAFC', images: [] },
      { name: 'Xanh đậm', hexCode: '#1E3A8A', images: [] },
    ],
    variants: [
      { name: '2.0L Deluxe', price: 749000000, seats: 5, fuelType: 'gasoline', transmission: 'automatic', engine: '2.0L SkyActiv-G', horsepower: 154, fuelConsumption: 6.9, groundClearance: 200, airbags: 6, hasAdas: false },
      { name: '2.0L Luxury', price: 789000000, seats: 5, fuelType: 'gasoline', transmission: 'automatic', engine: '2.0L SkyActiv-G', horsepower: 154, fuelConsumption: 6.9, groundClearance: 200, airbags: 6, hasAdas: true },
      { name: '2.0L Premium', price: 829000000, seats: 5, fuelType: 'gasoline', transmission: 'automatic', engine: '2.0L SkyActiv-G', horsepower: 154, fuelConsumption: 6.9, groundClearance: 200, airbags: 6, hasAdas: true },
    ],
  },
  {
    name: 'Mazda 3',
    brandName: 'Mazda',
    modelYear: 2026,
    bodyType: 'sedan',
    origin: 'ckd',
    isFeatured: false,
    description: 'Sedan hạng C thiết kế thể thao, nội thất cao cấp tối giản hướng về người lái.',
    highlights: ['Thiết kế KODO cao cấp', '7 túi khí tiêu chuẩn', 'Màn hình HUD hiển thị kính lái'],
    thumbnail: '',
    colors: [
      { name: 'Đỏ pha lê', hexCode: '#B91C1C', images: [] },
      { name: 'Xám titan', hexCode: '#475569', images: [] },
      { name: 'Trắng', hexCode: '#F8FAFC', images: [] },
    ],
    variants: [
      { name: '1.5L Deluxe', price: 599000000, seats: 5, fuelType: 'gasoline', transmission: 'automatic', engine: '1.5L SkyActiv-G', horsepower: 110, fuelConsumption: 6.2, groundClearance: 145, airbags: 7, hasAdas: false },
      { name: '1.5L Luxury', price: 649000000, seats: 5, fuelType: 'gasoline', transmission: 'automatic', engine: '1.5L SkyActiv-G', horsepower: 110, fuelConsumption: 6.2, groundClearance: 145, airbags: 7, hasAdas: false },
      { name: '1.5L Premium', price: 719000000, seats: 5, fuelType: 'gasoline', transmission: 'automatic', engine: '1.5L SkyActiv-G', horsepower: 110, fuelConsumption: 6.2, groundClearance: 145, airbags: 7, hasAdas: true },
    ],
  },
  {
    name: 'Mitsubishi Xpander',
    brandName: 'Mitsubishi',
    modelYear: 2026,
    bodyType: 'mpv',
    origin: 'cbu',
    isFeatured: true,
    description: 'MPV 7 chỗ quốc dân dành cho gia đình đông người, khoảng sáng gầm lên tới 225mm dễ dàng vượt ngập và đi đường dài.',
    highlights: ['7 chỗ ngồi rộng rãi cả 3 hàng', 'Khoảng sáng gầm 225mm', 'Điều hòa 2 giàn lạnh sâu'],
    thumbnail: '/images/cars/xpander.jpg',
    colors: [
      { name: 'Bạc', hexCode: '#CBD5E1', images: ['/images/cars/xpander.jpg'] },
      { name: 'Trắng', hexCode: '#F8FAFC', images: [] },
      { name: 'Đen', hexCode: '#111827', images: [] },
    ],
    variants: [
      { name: 'MT', price: 560000000, seats: 7, fuelType: 'gasoline', transmission: 'manual', engine: '1.5L MIVEC', horsepower: 104, fuelConsumption: 6.9, groundClearance: 205, airbags: 2, hasAdas: false },
      { name: 'AT', price: 598000000, seats: 7, fuelType: 'gasoline', transmission: 'automatic', engine: '1.5L MIVEC', horsepower: 104, fuelConsumption: 7.1, groundClearance: 225, airbags: 2, hasAdas: false },
      { name: 'AT Premium', price: 658000000, seats: 7, fuelType: 'gasoline', transmission: 'automatic', engine: '1.5L MIVEC', horsepower: 104, fuelConsumption: 7.1, groundClearance: 225, airbags: 2, hasAdas: false },
    ],
  },
  {
    name: 'Kia Seltos',
    brandName: 'Kia',
    modelYear: 2026,
    bodyType: 'suv',
    origin: 'ckd',
    isFeatured: true,
    description: 'SUV hạng B gọn gàng linh hoạt trong đô thị, nhiều tiện nghi như làm mát ghế và màn hình kép hiện đại.',
    highlights: ['Màn hình kép 10.25 inch', 'Làm mát hàng ghế trước', 'Tùy chọn động cơ Turbo mạnh mẽ'],
    thumbnail: '/images/cars/seltos.jpg',
    colors: [
      { name: 'Cam thể thao', hexCode: '#EA580C', images: ['/images/cars/seltos.jpg'] },
      { name: 'Trắng', hexCode: '#F8FAFC', images: [] },
      { name: 'Đỏ', hexCode: '#DC2626', images: [] },
    ],
    variants: [
      { name: '1.5 AT', price: 599000000, seats: 5, fuelType: 'gasoline', transmission: 'cvt', engine: '1.5L Smartstream', horsepower: 113, fuelConsumption: 6.3, groundClearance: 190, airbags: 2, hasAdas: false },
      { name: '1.5 Luxury', price: 679000000, seats: 5, fuelType: 'gasoline', transmission: 'cvt', engine: '1.5L Smartstream', horsepower: 113, fuelConsumption: 6.3, groundClearance: 190, airbags: 6, hasAdas: false },
      { name: '1.5 Turbo GT-Line', price: 764000000, seats: 5, fuelType: 'gasoline', transmission: 'dct', engine: '1.5L Turbo', horsepower: 158, fuelConsumption: 6.5, groundClearance: 190, airbags: 6, hasAdas: true },
    ],
  },
  {
    name: 'Kia Carnival',
    brandName: 'Kia',
    modelYear: 2026,
    bodyType: 'mpv',
    origin: 'ckd',
    isFeatured: false,
    description: 'MPV cỡ lớn hạng thương gia 7–8 chỗ, cửa trượt điện tiện lợi, động cơ máy dầu bền bỉ cho những chuyến đi xa.',
    highlights: ['Hàng ghế thương gia chỉnh điện', 'Cửa hông trượt điện thông minh', 'Động cơ dầu 2.2L tiết kiệm đường trường'],
    thumbnail: '',
    colors: [
      { name: 'Đen ngọc', hexCode: '#111827', images: [] },
      { name: 'Trắng ngọc trai', hexCode: '#F8FAFC', images: [] },
      { name: 'Xanh đậm', hexCode: '#1E3A8A', images: [] },
    ],
    variants: [
      { name: '2.2D Luxury 8 chỗ', price: 1299000000, seats: 8, fuelType: 'diesel', transmission: 'automatic', engine: '2.2L Smartstream Diesel', horsepower: 199, fuelConsumption: 6.5, groundClearance: 172, airbags: 8, hasAdas: true },
      { name: '2.2D Signature 7 chỗ', price: 1589000000, seats: 7, fuelType: 'diesel', transmission: 'automatic', engine: '2.2L Smartstream Diesel', horsepower: 199, fuelConsumption: 6.5, groundClearance: 172, airbags: 8, hasAdas: true },
    ],
  },
  {
    name: 'Ford Ranger',
    brandName: 'Ford',
    modelYear: 2026,
    bodyType: 'pickup',
    origin: 'ckd',
    isFeatured: true,
    description: 'Vua bán tải tại Việt Nam: khung gầm cứng vững, khả năng lội nước 800mm, vừa chở hàng công việc vừa đi phượt gia đình.',
    highlights: ['Khả năng lội nước 800mm', 'Dẫn động 2 cầu 4x4 (bản cao)', 'Màn hình dọc 12 inch SYNC 4A'],
    thumbnail: '/images/cars/ranger.jpg',
    colors: [
      { name: 'Vàng Luxe', hexCode: '#D97706', images: ['/images/cars/ranger.jpg'] },
      { name: 'Xám', hexCode: '#475569', images: [] },
      { name: 'Đen', hexCode: '#111827', images: [] },
    ],
    variants: [
      { name: 'XLS 4x2 AT', price: 707000000, seats: 5, fuelType: 'diesel', transmission: 'automatic', engine: '2.0L Single Turbo Diesel', horsepower: 170, fuelConsumption: 7.4, groundClearance: 235, airbags: 6, hasAdas: false },
      { name: 'Sport 4x4 AT', price: 864000000, seats: 5, fuelType: 'diesel', transmission: 'automatic', engine: '2.0L Single Turbo Diesel', horsepower: 170, fuelConsumption: 7.8, groundClearance: 235, airbags: 6, hasAdas: false },
      { name: 'Wildtrak 4x4 AT', price: 979000000, seats: 5, fuelType: 'diesel', transmission: 'automatic', engine: '2.0L Bi-Turbo Diesel', horsepower: 210, fuelConsumption: 8.1, groundClearance: 235, airbags: 6, hasAdas: true },
    ],
  },
  {
    name: 'VinFast VF 6',
    brandName: 'VinFast',
    modelYear: 2026,
    bodyType: 'suv',
    origin: 'ckd',
    isFeatured: true,
    description: 'SUV điện hạng B thiết kế bởi Torino Design, tăng tốc mượt mà, chi phí sạc điện rẻ hơn nhiều so với xe xăng.',
    highlights: ['100% thuần điện, chi phí vận hành thấp', 'Miễn lệ phí trước bạ xe điện', 'Trợ lý ảo tiếng Việt tích hợp'],
    thumbnail: '/images/cars/vf6.jpg',
    colors: [
      { name: 'Xanh lá đậm', hexCode: '#14532D', images: ['/images/cars/vf6.jpg'] },
      { name: 'Trắng', hexCode: '#F8FAFC', images: [] },
      { name: 'Đỏ', hexCode: '#B91C1C', images: [] },
    ],
    variants: [
      { name: 'Eco (Kèm pin)', price: 689000000, seats: 5, fuelType: 'electric', transmission: 'automatic', engine: 'Mô-tơ điện 130 kW', horsepower: 174, fuelConsumption: 0, groundClearance: 170, airbags: 4, hasAdas: false },
      { name: 'Plus (Kèm pin)', price: 749000000, seats: 5, fuelType: 'electric', transmission: 'automatic', engine: 'Mô-tơ điện 150 kW', horsepower: 201, fuelConsumption: 0, groundClearance: 170, airbags: 8, hasAdas: true },
    ],
  },
  {
    name: 'Honda CR-V',
    brandName: 'Honda',
    modelYear: 2026,
    bodyType: 'suv',
    origin: 'ckd',
    isFeatured: false,
    description: 'SUV hạng C cao cấp với cảm giác lái chắc chắn, có cả phiên bản 7 chỗ máy xăng Turbo và phiên bản 5 chỗ e:HEV Hybrid.',
    highlights: ['Gói an toàn Honda Sensing trên mọi bản', 'Tùy chọn 7 chỗ hoặc Hybrid 5 chỗ', '12 loa Bose (bản L/RS)'],
    thumbnail: '',
    colors: [
      { name: 'Trắng ngọc', hexCode: '#F8FAFC', images: [] },
      { name: 'Xanh đậm', hexCode: '#1E3A8A', images: [] },
      { name: 'Đỏ', hexCode: '#991B1B', images: [] },
    ],
    variants: [
      { name: 'G (7 chỗ)', price: 1029000000, seats: 7, fuelType: 'gasoline', transmission: 'cvt', engine: '1.5L VTEC Turbo', horsepower: 188, fuelConsumption: 7.3, groundClearance: 198, airbags: 8, hasAdas: true },
      { name: 'L AWD (7 chỗ)', price: 1250000000, seats: 7, fuelType: 'gasoline', transmission: 'cvt', engine: '1.5L VTEC Turbo', horsepower: 188, fuelConsumption: 7.8, groundClearance: 198, airbags: 8, hasAdas: true },
      { name: 'e:HEV RS (5 chỗ)', price: 1259000000, seats: 5, fuelType: 'hybrid', transmission: 'cvt', engine: '2.0L Hybrid', horsepower: 204, fuelConsumption: 5.2, groundClearance: 198, airbags: 8, hasAdas: true },
    ],
  },
];

const seedVehicles = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // 1. Nạp danh sách hãng xe trước và lưu ánh xạ: tên hãng -> _id
    const brandMap = {};
    for (const item of brandsData) {
      const slug = slugify(item.name);
      let brand = await Brand.findOne({ slug });
      if (!brand) {
        brand = await Brand.create(item);
        console.log(`✅ Đã tạo hãng: ${brand.name}`);
      } else {
        console.log(`⏭️  Hãng ${brand.name} đã tồn tại, bỏ qua`);
      }
      brandMap[brand.name] = brand._id;
    }

    // 2. Nạp danh sách mẫu xe, gắn đúng brand ObjectId
    for (const item of vehiclesData) {
      const slug = slugify(item.name);
      const existing = await Vehicle.findOne({ slug });
      if (existing) {
        console.log(`⏭️  Xe ${item.name} đã tồn tại, bỏ qua`);
        continue;
      }

      const { brandName, ...vehicleFields } = item;
      const vehicle = await Vehicle.create({
        ...vehicleFields,
        brand: brandMap[brandName],
      });
      console.log(`✅ Đã tạo xe: ${vehicle.name} (giá từ ${vehicle.minPrice.toLocaleString('vi-VN')} đ)`);
    }
  } catch (error) {
    console.error('❌ Seed thất bại:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedVehicles();