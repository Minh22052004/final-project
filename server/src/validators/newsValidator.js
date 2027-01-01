import { z } from 'zod';

const optionalDateRule = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => (val ? val : null));

export const createNewsSchema = z.object({
  title: z.string().trim().min(5, 'Tiêu đề tối thiểu 5 ký tự').max(150),
  summary: z.string().trim().min(10, 'Tóm tắt tối thiểu 10 ký tự').max(300),
  content: z.string().trim().min(20, 'Nội dung bài viết tối thiểu 20 ký tự'),
  thumbnail: z.string().trim().optional().default(''),
  type: z.enum(['news', 'promotion']).optional().default('news'),
  startDate: optionalDateRule,
  endDate: optionalDateRule,
  isPublished: z.boolean().optional().default(true),
});

export const updateNewsSchema = createNewsSchema.partial();