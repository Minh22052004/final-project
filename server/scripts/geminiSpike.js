import 'dotenv/config';
import mongoose from 'mongoose';
import { GoogleGenAI } from '@google/genai';
import '../src/models/Brand.js'; // Nạp model Brand để populate('brand') hoạt động
import Vehicle from '../src/models/Vehicle.js';

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

const SYSTEM_INSTRUCTION = `
Bạn là trợ lý tư vấn ô tô chuyên nghiệp của CarShowroom tại Việt Nam.
QUY TẮC BẮT BUỘC:
1. Luôn dùng công cụ search_vehicles để tra cứu dữ liệu xe thật trước khi gợi ý.
2. CHỈ được gợi ý các mẫu xe và mức giá có trong kết quả công cụ trả về. Tuyệt đối không bịa tên xe hay giá bán.
3. Trả lời bằng tiếng Việt thân thiện, ngắn gọn, giải thích rõ vì sao mỗi mẫu xe phù hợp với nhu cầu khách.
`;

// 1. Khai báo "công cụ" (tool) để Gemini biết server có hàm nào gọi được
const tools = [
  {
    type: 'function',
    name: 'search_vehicles',
    description: 'Tìm kiếm các mẫu ô tô có sẵn trong cơ sở dữ liệu showroom theo ngân sách, số chỗ, kiểu dáng và nhiên liệu.',
    parameters: {
      type: 'object',
      properties: {
        maxPrice: {
          type: 'number',
          description: 'Ngân sách tối đa tính bằng VND (VD: 800 triệu = 800000000).',
        },
        seats: {
          type: 'number',
          description: 'Số chỗ ngồi tối thiểu khách cần (VD: 5 hoặc 7).',
        },
        bodyType: {
          type: 'string',
          enum: ['sedan', 'suv', 'mpv', 'pickup', 'hatchback', 'coupe'],
          description: 'Kiểu dáng xe nếu khách nhắc tới hoặc phù hợp mục đích (VD: đi tỉnh/đường xa -> suv hoặc mpv).',
        },
        fuelType: {
          type: 'string',
          enum: ['gasoline', 'diesel', 'hybrid', 'electric'],
          description: 'Loại nhiên liệu nếu khách có yêu cầu cụ thể.',
        },
      },
    },
  },
];

// 2. Hàm thực thi thật trên MongoDB Atlas khi Gemini gọi tool search_vehicles
async function executeSearchVehicles(args = {}) {
  const filter = { isActive: true };
  if (args.maxPrice) filter.minPrice = { $lte: Number(args.maxPrice) };
  if (args.seats) filter.seatsList = { $elemMatch: { $gte: Number(args.seats) } };
  if (args.bodyType) filter.bodyType = args.bodyType;
  if (args.fuelType) filter.fuelTypes = args.fuelType;

  const vehicles = await Vehicle.find(filter)
    .populate('brand', 'name')
    .sort({ minPrice: 1 })
    .limit(5);

  // Chỉ gửi những thông số cần thiết cho AI để tiết kiệm token và tránh nhiễu
  return vehicles.map((v) => ({
    name: v.name,
    slug: v.slug,
    brand: v.brand?.name,
    bodyType: v.bodyType,
    minPriceVND: v.minPrice,
    maxPriceVND: v.maxPrice,
    highlights: v.highlights,
    variants: v.variants.map((vr) => ({
      name: vr.name,
      priceVND: vr.price,
      seats: vr.seats,
      fuelType: vr.fuelType,
      groundClearanceMm: vr.groundClearance,
      fuelConsumption: vr.fuelConsumption,
      hasAdas: vr.hasAdas,
    })),
  }));
}

async function runSpike() {
  if (!process.env.GEMINI_API_KEY) {
    console.error('❌ Thiếu GEMINI_API_KEY trong file server/.env');
    process.exit(1);
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const userPrompt = 'Nhà mình có 5 người, ngân sách tầm 800 triệu, hay đi tỉnh đường xa thì nên chọn mẫu xe nào ở showroom?';

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Đã kết nối MongoDB Atlas');
    console.log(`\n👤 Khách hỏi: "${userPrompt}"\n`);

    // Lượt 1: gửi câu hỏi cho Gemini kèm danh sách tools
    let interaction = await ai.interactions.create({
      model: MODEL,
      system_instruction: SYSTEM_INSTRUCTION,
      input: userPrompt,
      tools,
    });

    // Vòng lặp xử lý function call (nếu Gemini yêu cầu gọi công cụ)
    const functionCalls = (interaction.steps || []).filter((step) => step.type === 'function_call');

    if (functionCalls.length > 0) {
      const toolResults = [];

      for (const call of functionCalls) {
        console.log(`🔧 Gemini gọi tool: ${call.name}(${JSON.stringify(call.arguments)})`);

        let resultData = { error: 'Tool không tồn tại' };
        if (call.name === 'search_vehicles') {
          resultData = await executeSearchVehicles(call.arguments);
          console.log(`📦 MongoDB trả về ${resultData.length} mẫu xe thật.`);
        }

        toolResults.push({
          type: 'function_result',
          name: call.name,
          call_id: call.id,
          result: JSON.stringify(resultData),
        });
      }

      // Lượt 2: gửi kết quả thật từ MongoDB lại cho Gemini để viết câu trả lời
      interaction = await ai.interactions.create({
        model: MODEL,
        previous_interaction_id: interaction.id,
        system_instruction: SYSTEM_INSTRUCTION,
        tools,
        input: toolResults,
      });
    }

    console.log('\n🤖 Gemini trả lời:\n');
    console.log(interaction.output_text);
  } catch (error) {
    console.error('❌ Lỗi gọi Gemini API:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSpike();